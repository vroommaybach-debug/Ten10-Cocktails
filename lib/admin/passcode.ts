import crypto from 'node:crypto';

const SCRYPT_KEYLEN = 64;
const PASSCODE_MIN_LENGTH = 8;
const PASSCODE_MAX_LENGTH = 64;
const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours

// In-memory ephemeral fallback when ADMIN_SESSION_SECRET is unset (never persisted).
const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

export interface AdminSessionPayload {
  uid: string;
  email: string;
  iat: number;
  exp: number;
}

function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  const passcode = process.env.ADMIN_PASSCODE?.trim();
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim();
  if (passcode || projectId) {
    return crypto
      .createHmac('sha256', passcode || 'ten10-session-key')
      .update(`${projectId || 'ten10cocktails.co.ng'}:admin-session-v1`)
      .digest('hex');
  }
  return EPHEMERAL_SESSION_SECRET;
}

export function validatePasscodeInput(passcode: unknown): {
  valid: boolean;
  value: string;
  error?: string;
} {
  if (typeof passcode !== 'string') {
    return {valid: false, value: '', error: 'Passcode must be a text string.'};
  }
  if (passcode !== passcode.trim()) {
    return {
      valid: false,
      value: '',
      error: 'Passcode cannot start or end with spaces.',
    };
  }
  if (passcode.length < PASSCODE_MIN_LENGTH) {
    return {
      valid: false,
      value: '',
      error: `Passcode must be at least ${PASSCODE_MIN_LENGTH} characters long.`,
    };
  }
  if (passcode.length > PASSCODE_MAX_LENGTH) {
    return {
      valid: false,
      value: '',
      error: `Passcode cannot exceed ${PASSCODE_MAX_LENGTH} characters.`,
    };
  }
  if (/[\x00-\x1f\x7f]/.test(passcode)) {
    return {
      valid: false,
      value: '',
      error: 'Passcode contains unsupported control characters.',
    };
  }
  return {valid: true, value: passcode};
}

export function hashPasscode(plainPasscode: string): string {
  const check = validatePasscodeInput(plainPasscode);
  if (!check.valid) {
    throw new Error(check.error || 'Invalid passcode format.');
  }
  const saltHex = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(check.value, saltHex, SCRYPT_KEYLEN);
  return `scrypt$${saltHex}$${derived.toString('hex')}`;
}

export function verifyPasscodeHash(
  candidate: string,
  storedHash: string
): boolean {
  if (!candidate || typeof candidate !== 'string') return false;
  if (typeof storedHash !== 'string') return false;

  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;

  const [, saltHex, hashHex] = parts;
  if (!/^[a-f0-9]{16,128}$/.test(saltHex) || !/^[a-f0-9]{64,256}$/.test(hashHex)) {
    return false;
  }

  try {
    const expectedBuffer = Buffer.from(hashHex, 'hex');
    const derived = crypto.scryptSync(candidate, saltHex, expectedBuffer.length);
    if (derived.length !== expectedBuffer.length) return false;
    return crypto.timingSafeEqual(derived, expectedBuffer);
  } catch {
    return false;
  }
}

/**
 * Compares SHA-256 digests via timingSafeEqual so candidate length never leaks
 * timing differences against a configured environment passcode.
 */
export function verifyPlainPasscodeConstantTime(
  candidate: string,
  expected: string
): boolean {
  if (!candidate || !expected) return false;
  const candidateDigest = crypto
    .createHash('sha256')
    .update(candidate, 'utf8')
    .digest();
  const expectedDigest = crypto
    .createHash('sha256')
    .update(expected, 'utf8')
    .digest();
  return crypto.timingSafeEqual(candidateDigest, expectedDigest);
}

export function signAdminSessionToken(params: {
  uid: string;
  email: string;
  nowMs?: number;
  ttlMs?: number;
}): string {
  const iat = params.nowMs ?? Date.now();
  const exp = iat + (params.ttlMs ?? SESSION_TTL_MS);
  const payload: AdminSessionPayload = {
    uid: params.uid,
    email: params.email,
    iat,
    exp,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url'
  );
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  return `${encodedPayload}.${signature}`;
}

export function verifyAdminSessionToken(
  token: string,
  options?: {expectedUid?: string; nowMs?: number}
): AdminSessionPayload | null {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;

  const encodedPayload = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encodedPayload)
    .digest('base64url');

  const providedBuf = Buffer.from(providedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    providedBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(providedBuf, expectedBuf)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as Partial<AdminSessionPayload>;
    if (
      typeof parsed.uid !== 'string' ||
      typeof parsed.email !== 'string' ||
      typeof parsed.iat !== 'number' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    const nowMs = options?.nowMs ?? Date.now();
    if (parsed.exp <= nowMs) return null;
    if (options?.expectedUid && parsed.uid !== options.expectedUid) {
      return null;
    }
    return parsed as AdminSessionPayload;
  } catch {
    return null;
  }
}

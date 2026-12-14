import {NextRequest, NextResponse} from 'next/server';
import {
  hashPasscode,
  signAdminSessionToken,
  validatePasscodeInput,
  verifyAdminSessionToken,
  verifyPasscodeHash,
  verifyPlainPasscodeConstantTime,
} from '@/lib/admin/passcode';
import {
  readFirestorePasscodeSetting,
  verifyFirebaseAdminCaller,
  writeFirestorePasscodeSetting,
  type VerifiedAdminResult,
} from '@/lib/firebase/server-rest';

const MAX_FAILED_ATTEMPTS = 6;
const LOCKOUT_MS = 60_000;
const MAX_ATTEMPT_KEYS = 500;
const attemptStore = new Map<string, {count: number; lockedUntil: number}>();

// Holds scrypt-hashed override if changed before Firebase Email & Password syncs to Firestore.
let runtimePasscodeOverride: {
  passcodeHash: string;
  updatedAt: string;
  updatedByEmail: string;
} | null = null;

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getRateLimitKey(req: NextRequest, uid?: string): string {
  if (uid) return `uid:${uid}`;
  const fwd = req.headers.get('x-forwarded-for');
  const firstIp = fwd ? fwd.split(',')[0].trim() : 'local';
  return `ip:${firstIp || 'local'}`;
}

function getLockoutRemainingMs(key: string): number {
  const entry = attemptStore.get(key);
  if (!entry) return 0;
  if (entry.lockedUntil > Date.now()) {
    return entry.lockedUntil - Date.now();
  }
  if (entry.lockedUntil > 0) {
    attemptStore.delete(key);
  }
  return 0;
}

function recordFailure(key: string) {
  if (attemptStore.size >= MAX_ATTEMPT_KEYS) {
    attemptStore.clear();
  }
  const current = attemptStore.get(key) ?? {count: 0, lockedUntil: 0};
  const nextCount = current.count + 1;
  if (nextCount >= MAX_FAILED_ATTEMPTS) {
    attemptStore.set(key, {count: 0, lockedUntil: Date.now() + LOCKOUT_MS});
  } else {
    attemptStore.set(key, {count: nextCount, lockedUntil: 0});
  }
}

function clearFailures(key: string) {
  attemptStore.delete(key);
}

function getConfiguredEnvPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || '';
}

async function resolveOptionalFirebaseAdmin(
  req: NextRequest
): Promise<VerifiedAdminResult | null> {
  const authHeader = req.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return verifyFirebaseAdminCaller(authHeader);
}

async function verifyAgainstActivePasscode(params: {
  candidate: string;
  caller: VerifiedAdminResult | null;
}): Promise<{
  verified: boolean;
  source: 'firestore' | 'runtime' | 'env' | 'needs_setup';
}> {
  if (params.caller?.ok) {
    const stored = await readFirestorePasscodeSetting({
      idToken: params.caller.idToken,
      config: params.caller.config,
    });
    if (stored.exists && stored.passcodeHash) {
      return {
        verified: verifyPasscodeHash(params.candidate, stored.passcodeHash),
        source: 'firestore',
      };
    }
  }

  if (runtimePasscodeOverride) {
    return {
      verified: verifyPasscodeHash(
        params.candidate,
        runtimePasscodeOverride.passcodeHash
      ),
      source: 'runtime',
    };
  }

  const envPasscode = getConfiguredEnvPasscode();
  if (envPasscode) {
    return {
      verified: verifyPlainPasscodeConstantTime(params.candidate, envPasscode),
      source: 'env',
    };
  }

  return {verified: false, source: 'needs_setup'};
}

export async function GET(req: NextRequest) {
  try {
    const caller = await resolveOptionalFirebaseAdmin(req);
    const firebaseConnected = Boolean(caller?.ok);

    if (caller?.ok) {
      const stored = await readFirestorePasscodeSetting({
        idToken: caller.idToken,
        config: caller.config,
      });
      if (stored.exists && stored.passcodeHash) {
        return NextResponse.json({
          configured: true,
          source: 'firestore',
          firebaseConnected: true,
          updatedAt: stored.updatedAt ?? null,
          updatedByEmail: stored.updatedByEmail ?? null,
        });
      }
    }

    if (runtimePasscodeOverride) {
      return NextResponse.json({
        configured: true,
        source: 'runtime',
        firebaseConnected,
        updatedAt: runtimePasscodeOverride.updatedAt,
        updatedByEmail: runtimePasscodeOverride.updatedByEmail,
      });
    }

    const envPasscode = getConfiguredEnvPasscode();
    if (envPasscode) {
      return NextResponse.json({
        configured: true,
        source: 'env',
        firebaseConnected,
        updatedAt: null,
        updatedByEmail: null,
      });
    }

    return NextResponse.json({
      configured: false,
      source: 'needs_setup',
      firebaseConnected,
      updatedAt: null,
      updatedByEmail: null,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Unable to check passcode configuration.';
    return NextResponse.json({error: message}, {status: 500});
  }
}

export async function POST(req: NextRequest) {
  const caller = await resolveOptionalFirebaseAdmin(req);
  const rateKey = getRateLimitKey(req, caller?.ok ? caller.uid : undefined);

  const lockMs = getLockoutRemainingMs(rateKey);
  if (lockMs > 0) {
    return NextResponse.json(
      {
        error: `Too many failed attempts. Try again in ${Math.ceil(lockMs / 1000)}s.`,
      },
      {status: 429}
    );
  }

  let body: {mode?: string; passcode?: string; newPasscode?: string} = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({error: 'Invalid JSON request body.'}, {status: 400});
  }

  const operatorUid = caller?.ok ? caller.uid : 'passcode-operator';
  const operatorEmail = caller?.ok
    ? caller.email
    : 'operator@ten10cocktails.co.ng';

  try {
    if (body.mode === 'sync_runtime') {
      const adminSessionHeader = req.headers.get('x-admin-session')?.trim();
      const validSession = adminSessionHeader
        ? verifyAdminSessionToken(adminSessionHeader)
        : null;

      if (!validSession || !caller?.ok) {
        return NextResponse.json(
          {error: 'Valid admin session and verified Firebase session required.'},
          {status: 401}
        );
      }

      if (!runtimePasscodeOverride) {
        return NextResponse.json({ok: true, synced: false});
      }

      await writeFirestorePasscodeSetting({
        idToken: caller.idToken,
        config: caller.config,
        uid: caller.uid,
        email: caller.email,
        passcodeHash: runtimePasscodeOverride.passcodeHash,
        action: 'update_passcode',
      });

      return NextResponse.json({
        ok: true,
        synced: true,
        source: 'firestore',
        updatedAt: runtimePasscodeOverride.updatedAt,
        updatedByEmail: caller.email,
      });
    }

    if (body.mode === 'setup') {
      const envPasscode = getConfiguredEnvPasscode();
      let firestoreHasHash = false;
      if (caller?.ok) {
        const stored = await readFirestorePasscodeSetting({
          idToken: caller.idToken,
          config: caller.config,
        });
        firestoreHasHash = Boolean(stored.exists && stored.passcodeHash);
      }

      if (firestoreHasHash || runtimePasscodeOverride || envPasscode) {
        return NextResponse.json(
          {
            error:
              'An admin passcode is already active. Unlock with your current passcode.',
          },
          {status: 409}
        );
      }

      const check = validatePasscodeInput(body.newPasscode);
      if (!check.valid) {
        return NextResponse.json(
          {error: check.error || 'Invalid passcode.'},
          {status: 400}
        );
      }

      const passcodeHash = hashPasscode(check.value);
      const nowIso = new Date().toISOString();
      runtimePasscodeOverride = {
        passcodeHash,
        updatedAt: nowIso,
        updatedByEmail: operatorEmail,
      };

      let savedSource: 'firestore' | 'runtime' = 'runtime';
      if (caller?.ok) {
        await writeFirestorePasscodeSetting({
          idToken: caller.idToken,
          config: caller.config,
          uid: caller.uid,
          email: caller.email,
          passcodeHash,
          action: 'setup_passcode',
        });
        savedSource = 'firestore';
      }

      const token = signAdminSessionToken({
        uid: operatorUid,
        email: operatorEmail,
      });
      clearFailures(rateKey);
      return NextResponse.json({
        ok: true,
        source: savedSource,
        firebaseConnected: Boolean(caller?.ok),
        token,
      });
    }

    const candidate = typeof body.passcode === 'string' ? body.passcode : '';
    if (!candidate) {
      return NextResponse.json(
        {error: 'Please enter the admin passcode.'},
        {status: 400}
      );
    }

    const check = await verifyAgainstActivePasscode({candidate, caller});

    if (check.source === 'needs_setup') {
      return NextResponse.json(
        {
          error:
            'No admin passcode configured yet. Set an initial passcode to continue.',
          source: 'needs_setup',
        },
        {status: 409}
      );
    }

    if (!check.verified) {
      recordFailure(rateKey);
      await delay(350);
      return NextResponse.json(
        {error: 'Incorrect admin passcode. Please try again.'},
        {status: 401}
      );
    }

    clearFailures(rateKey);
    const token = signAdminSessionToken({
      uid: operatorUid,
      email: operatorEmail,
    });
    return NextResponse.json({
      ok: true,
      source: check.source,
      firebaseConnected: Boolean(caller?.ok),
      token,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to verify passcode.';
    return NextResponse.json({error: message}, {status: 500});
  }
}

export async function PUT(req: NextRequest) {
  const caller = await resolveOptionalFirebaseAdmin(req);
  const adminSessionHeader = req.headers.get('x-admin-session')?.trim();
  const validSession = adminSessionHeader
    ? verifyAdminSessionToken(adminSessionHeader)
    : null;

  if (!validSession && !caller?.ok) {
    return NextResponse.json(
      {error: 'Unlock the admin console before changing the passcode.'},
      {status: 401}
    );
  }

  const rateKey = getRateLimitKey(req, caller?.ok ? caller.uid : undefined);
  const lockMs = getLockoutRemainingMs(rateKey);
  if (lockMs > 0) {
    return NextResponse.json(
      {
        error: `Too many failed attempts. Try again in ${Math.ceil(lockMs / 1000)}s.`,
      },
      {status: 429}
    );
  }

  let body: {currentPasscode?: string; newPasscode?: string} = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return NextResponse.json({error: 'Invalid JSON request body.'}, {status: 400});
  }

  const currentPasscode =
    typeof body.currentPasscode === 'string' ? body.currentPasscode : '';
  const newCheck = validatePasscodeInput(body.newPasscode);

  if (!newCheck.valid) {
    return NextResponse.json(
      {error: newCheck.error || 'New passcode is invalid.'},
      {status: 400}
    );
  }

  try {
    const check = await verifyAgainstActivePasscode({
      candidate: currentPasscode,
      caller,
    });

    if (check.source !== 'needs_setup' && !check.verified) {
      recordFailure(rateKey);
      await delay(350);
      return NextResponse.json(
        {error: 'Current passcode is incorrect.'},
        {status: 401}
      );
    }

    if (currentPasscode === newCheck.value && check.source !== 'needs_setup') {
      return NextResponse.json(
        {error: 'New passcode must differ from the current passcode.'},
        {status: 400}
      );
    }

    const passcodeHash = hashPasscode(newCheck.value);
    const operatorUid = caller?.ok ? caller.uid : validSession?.uid || 'passcode-operator';
    const operatorEmail = caller?.ok
      ? caller.email
      : validSession?.email || 'operator@ten10cocktails.co.ng';
    const nowIso = new Date().toISOString();

    runtimePasscodeOverride = {
      passcodeHash,
      updatedAt: nowIso,
      updatedByEmail: operatorEmail,
    };

    let savedSource: 'firestore' | 'runtime' = 'runtime';
    if (caller?.ok) {
      await writeFirestorePasscodeSetting({
        idToken: caller.idToken,
        config: caller.config,
        uid: caller.uid,
        email: caller.email,
        passcodeHash,
        action:
          check.source === 'needs_setup' ? 'setup_passcode' : 'update_passcode',
      });
      savedSource = 'firestore';
    }

    clearFailures(rateKey);
    const token = signAdminSessionToken({
      uid: operatorUid,
      email: operatorEmail,
    });
    return NextResponse.json({
      ok: true,
      source: savedSource,
      persistedToFirestore: savedSource === 'firestore',
      token,
      updatedAt: nowIso,
      updatedByEmail: operatorEmail,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to update passcode.';
    return NextResponse.json({error: message}, {status: 500});
  }
}

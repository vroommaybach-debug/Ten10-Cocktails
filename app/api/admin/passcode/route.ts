import {NextRequest, NextResponse} from 'next/server';
import {
  hashPasscode,
  signAdminSessionToken,
  validatePasscodeInput,
  verifyPasscodeHash,
  verifyPlainPasscodeConstantTime,
} from '@/lib/admin/passcode';
import {
  readFirestorePasscodeSetting,
  verifyFirebaseAdminCaller,
  writeFirestorePasscodeSetting,
} from '@/lib/firebase/server-rest';

const MAX_FAILED_ATTEMPTS = 6;
const LOCKOUT_MS = 60_000;
const attemptStore = new Map<string, {count: number; lockedUntil: number}>();

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getLockoutRemainingMs(uid: string): number {
  const entry = attemptStore.get(uid);
  if (!entry) return 0;
  if (entry.lockedUntil > Date.now()) {
    return entry.lockedUntil - Date.now();
  }
  if (entry.lockedUntil > 0) {
    attemptStore.delete(uid);
  }
  return 0;
}

function recordFailure(uid: string) {
  const current = attemptStore.get(uid) ?? {count: 0, lockedUntil: 0};
  const nextCount = current.count + 1;
  if (nextCount >= MAX_FAILED_ATTEMPTS) {
    attemptStore.set(uid, {count: 0, lockedUntil: Date.now() + LOCKOUT_MS});
  } else {
    attemptStore.set(uid, {count: nextCount, lockedUntil: 0});
  }
}

function clearFailures(uid: string) {
  attemptStore.delete(uid);
}

function getConfiguredEnvPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || '';
}

async function verifyAgainstActivePasscode(params: {
  candidate: string;
  idToken: string;
  config: Parameters<typeof readFirestorePasscodeSetting>[0]['config'];
}): Promise<{
  verified: boolean;
  source: 'firestore' | 'env' | 'needs_setup';
}> {
  const stored = await readFirestorePasscodeSetting({
    idToken: params.idToken,
    config: params.config,
  });

  if (stored.exists && stored.passcodeHash) {
    return {
      verified: verifyPasscodeHash(params.candidate, stored.passcodeHash),
      source: 'firestore',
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
  const caller = await verifyFirebaseAdminCaller(
    req.headers.get('authorization')
  );
  if (!caller.ok) {
    return NextResponse.json({error: caller.error}, {status: caller.status});
  }

  try {
    const stored = await readFirestorePasscodeSetting({
      idToken: caller.idToken,
      config: caller.config,
    });
    const envPasscode = getConfiguredEnvPasscode();

    if (stored.exists && stored.passcodeHash) {
      return NextResponse.json({
        configured: true,
        source: 'firestore',
        updatedAt: stored.updatedAt ?? null,
        updatedByEmail: stored.updatedByEmail ?? null,
      });
    }

    if (envPasscode) {
      return NextResponse.json({
        configured: true,
        source: 'env',
        updatedAt: null,
        updatedByEmail: null,
      });
    }

    return NextResponse.json({
      configured: false,
      source: 'needs_setup',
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
  const caller = await verifyFirebaseAdminCaller(
    req.headers.get('authorization')
  );
  if (!caller.ok) {
    return NextResponse.json({error: caller.error}, {status: caller.status});
  }

  const lockMs = getLockoutRemainingMs(caller.uid);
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

  try {
    if (body.mode === 'setup') {
      const stored = await readFirestorePasscodeSetting({
        idToken: caller.idToken,
        config: caller.config,
      });
      const envPasscode = getConfiguredEnvPasscode();
      if ((stored.exists && stored.passcodeHash) || envPasscode) {
        return NextResponse.json(
          {
            error:
              'An admin passcode is already active. Please unlock using your current passcode.',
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
      await writeFirestorePasscodeSetting({
        idToken: caller.idToken,
        config: caller.config,
        uid: caller.uid,
        email: caller.email,
        passcodeHash,
        action: 'setup_passcode',
      });

      const token = signAdminSessionToken({uid: caller.uid, email: caller.email});
      clearFailures(caller.uid);
      return NextResponse.json({ok: true, source: 'firestore', token});
    }

    const candidate = typeof body.passcode === 'string' ? body.passcode : '';
    if (!candidate) {
      return NextResponse.json(
        {error: 'Please enter the admin passcode.'},
        {status: 400}
      );
    }

    const check = await verifyAgainstActivePasscode({
      candidate,
      idToken: caller.idToken,
      config: caller.config,
    });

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
      recordFailure(caller.uid);
      await delay(350);
      return NextResponse.json(
        {error: 'Incorrect admin passcode. Please try again.'},
        {status: 401}
      );
    }

    clearFailures(caller.uid);
    const token = signAdminSessionToken({uid: caller.uid, email: caller.email});
    return NextResponse.json({ok: true, source: check.source, token});
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to verify passcode.';
    return NextResponse.json({error: message}, {status: 500});
  }
}

export async function PUT(req: NextRequest) {
  const caller = await verifyFirebaseAdminCaller(
    req.headers.get('authorization')
  );
  if (!caller.ok) {
    return NextResponse.json({error: caller.error}, {status: caller.status});
  }

  const lockMs = getLockoutRemainingMs(caller.uid);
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
      idToken: caller.idToken,
      config: caller.config,
    });

    if (check.source !== 'needs_setup' && !check.verified) {
      recordFailure(caller.uid);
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
    await writeFirestorePasscodeSetting({
      idToken: caller.idToken,
      config: caller.config,
      uid: caller.uid,
      email: caller.email,
      passcodeHash,
      action: check.source === 'needs_setup' ? 'setup_passcode' : 'update_passcode',
    });

    clearFailures(caller.uid);
    const token = signAdminSessionToken({uid: caller.uid, email: caller.email});
    return NextResponse.json({
      ok: true,
      source: 'firestore',
      token,
      updatedByEmail: caller.email,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Unable to update passcode.';
    return NextResponse.json({error: message}, {status: 500});
  }
}

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const BOOTSTRAP_ADMIN_EMAIL = 'junestudioimagineai@gmail.com';

interface ServerFirebaseConfig {
  apiKey: string;
  projectId: string;
  databaseId: string;
}

export function getServerFirebaseConfig(): ServerFirebaseConfig {
  let fileConfig: {
    apiKey?: string;
    projectId?: string;
    firestoreDatabaseId?: string;
  } = {};

  const configPath = path.join(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    try {
      fileConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    } catch {
      fileConfig = {};
    }
  }

  return {
    apiKey:
      process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() ||
      fileConfig.apiKey?.trim() ||
      '',
    projectId:
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() ||
      fileConfig.projectId?.trim() ||
      '',
    databaseId:
      process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID?.trim() ||
      fileConfig.firestoreDatabaseId?.trim() ||
      '(default)',
  };
}

export type VerifiedAdminResult =
  | {
      ok: true;
      uid: string;
      email: string;
      displayName?: string;
      idToken: string;
      config: ServerFirebaseConfig;
    }
  | {
      ok: false;
      status: number;
      error: string;
    };

export async function verifyFirebaseAdminCaller(
  authHeader: string | null
): Promise<VerifiedAdminResult> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return {
      ok: false,
      status: 401,
      error: 'Authentication required. Please sign in with your Email & Password first.',
    };
  }

  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    return {
      ok: false,
      status: 401,
      error: 'Missing Firebase ID token.',
    };
  }

  const config = getServerFirebaseConfig();
  if (!config.apiKey || !config.projectId) {
    return {
      ok: false,
      status: 500,
      error: 'Firebase configuration is incomplete on the server.',
    };
  }

  try {
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(config.apiKey)}`,
      {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({idToken}),
        cache: 'no-store',
      }
    );

    if (!lookupRes.ok) {
      return {
        ok: false,
        status: 401,
        error: 'Session expired or invalid. Please sign in with Email & Password again.',
      };
    }

    const lookupData = (await lookupRes.json()) as {
      users?: Array<{
        localId?: string;
        email?: string;
        emailVerified?: boolean;
        displayName?: string;
      }>;
    };
    const user = lookupData.users?.[0];

    if (!user?.localId || !user.email || !user.emailVerified) {
      return {
        ok: false,
        status: 403,
        error: 'A verified operator email address is required for Firebase database access.',
      };
    }

    const normalizedEmail = user.email.toLowerCase();
    let isAuthorized = normalizedEmail === BOOTSTRAP_ADMIN_EMAIL;

    if (!isAuthorized) {
      const adminDocUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(config.databaseId)}/documents/admins/${encodeURIComponent(user.localId)}`;
      const adminCheckRes = await fetch(adminDocUrl, {
        method: 'GET',
        headers: {Authorization: `Bearer ${idToken}`},
        cache: 'no-store',
      });
      if (adminCheckRes.ok) {
        const docJson = (await adminCheckRes.json()) as {
          fields?: {role?: {stringValue?: string}};
        };
        isAuthorized = docJson.fields?.role?.stringValue === 'admin';
      }
    }

    if (!isAuthorized) {
      return {
        ok: false,
        status: 403,
        error:
          'This Firebase operator account is not authorized for Ten10 Cocktails admin access.',
      };
    }

    return {
      ok: true,
      uid: user.localId,
      email: user.email,
      displayName: user.displayName,
      idToken,
      config,
    };
  } catch {
    return {
      ok: false,
      status: 502,
      error: 'Unable to verify Firebase session right now.',
    };
  }
}

export interface StoredPasscodeSetting {
  exists: boolean;
  passcodeHash: string | null;
  updatedByEmail?: string;
  updatedAt?: string;
}

export async function readFirestorePasscodeSetting(params: {
  idToken: string;
  config: ServerFirebaseConfig;
}): Promise<StoredPasscodeSetting> {
  const {idToken, config} = params;
  const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(config.projectId)}/databases/${encodeURIComponent(config.databaseId)}/documents/admin_settings/passcode`;

  const res = await fetch(docUrl, {
    method: 'GET',
    headers: {Authorization: `Bearer ${idToken}`},
    cache: 'no-store',
  });

  if (res.status === 404) {
    return {exists: false, passcodeHash: null};
  }

  if (!res.ok) {
    throw new Error(`Unable to read passcode setting (${res.status}).`);
  }

  const json = (await res.json()) as {
    fields?: {
      passcodeHash?: {stringValue?: string};
      updatedByEmail?: {stringValue?: string};
      updatedAt?: {timestampValue?: string};
    };
  };

  return {
    exists: true,
    passcodeHash: json.fields?.passcodeHash?.stringValue ?? null,
    updatedByEmail: json.fields?.updatedByEmail?.stringValue,
    updatedAt: json.fields?.updatedAt?.timestampValue,
  };
}

export async function writeFirestorePasscodeSetting(params: {
  idToken: string;
  config: ServerFirebaseConfig;
  uid: string;
  email: string;
  passcodeHash: string;
  action: 'update_passcode' | 'setup_passcode';
}): Promise<void> {
  const {idToken, config, uid, email, passcodeHash, action} = params;
  const baseDocPrefix = `projects/${config.projectId}/databases/${config.databaseId}/documents`;
  const logId = `log_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const commitUrl = `https://firestore.googleapis.com/v1/${baseDocPrefix}:commit`;

  const res = await fetch(commitUrl, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${idToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      writes: [
        {
          update: {
            name: `${baseDocPrefix}/admin_settings/passcode`,
            fields: {
              passcodeHash: {stringValue: passcodeHash},
              updatedByUid: {stringValue: uid},
              updatedByEmail: {stringValue: email},
            },
          },
          updateTransforms: [
            {
              fieldPath: 'updatedAt',
              setToServerValue: 'REQUEST_TIME',
            },
          ],
        },
        {
          update: {
            name: `${baseDocPrefix}/activity_logs/${logId}`,
            fields: {
              actorUid: {stringValue: uid},
              actorEmail: {stringValue: email},
              action: {stringValue: action},
              entityType: {stringValue: 'admin_settings'},
              entityId: {stringValue: 'passcode'},
              summary: {
                stringValue:
                  action === 'setup_passcode'
                    ? 'Configured initial admin console passcode.'
                    : 'Changed admin console passcode.',
              },
            },
          },
          updateTransforms: [
            {
              fieldPath: 'createdAt',
              setToServerValue: 'REQUEST_TIME',
            },
          ],
        },
      ],
    }),
    cache: 'no-store',
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(
      `Failed to save passcode setting (${res.status}): ${errText.slice(0, 180)}`
    );
  }
}

import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth, type Auth, type DecodedIdToken } from 'firebase-admin/auth';
import { env } from '../config/env.js';

/**
 * Firebase Admin SDK singleton.
 *
 * The private key comes from .env as a single line with literal `\n` sequences.
 * Firebase needs real newlines, so we replace them here.
 *
 * Never log the private key.
 */
function initFirebaseAdmin(): App {
    const existing = getApps();
    if (existing.length > 0) {
        return existing[0]!;
    }

    const privateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n');

    return initializeApp({
        credential: cert({
            projectId: env.FIREBASE_PROJECT_ID,
            clientEmail: env.FIREBASE_CLIENT_EMAIL,
            privateKey,
        }),
    });
}

const firebaseApp: App = initFirebaseAdmin();
export const firebaseAuth: Auth = getAuth(firebaseApp);

/**
 * Verify an ID token and return the decoded payload.
 * Throws if the token is invalid, expired, or revoked.
 */
export async function verifyIdToken(idToken: string): Promise<DecodedIdToken> {
    return firebaseAuth.verifyIdToken(idToken, /* checkRevoked */ true);
}

/**
 * Delete a user from Firebase. Best-effort: the caller should catch and log.
 */
export async function deleteFirebaseUser(uid: string): Promise<void> {
    await firebaseAuth.deleteUser(uid);
}

export type { DecodedIdToken };

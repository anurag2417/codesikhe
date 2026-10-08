import type { DecodedIdToken } from 'firebase-admin/auth';

/**
 * A minimal but valid-looking DecodedIdToken for tests.
 */
export function makeDecodedToken(overrides: Partial<DecodedIdToken> = {}): DecodedIdToken {
    const now = Math.floor(Date.now() / 1000);
    return {
        aud: 'codesikhe-test',
        auth_time: now,
        exp: now + 3600,
        iat: now,
        iss: 'https://securetoken.google.com/codesikhe-test',
        sub: overrides.uid ?? 'test-uid',
        uid: overrides.uid ?? 'test-uid',
        firebase: { identities: {}, sign_in_provider: 'password' },
        ...overrides,
    } as DecodedIdToken;
}

/**
 * Installs a mock on the firebaseAdmin module. Call this at the top of a test
 * file (inside `vi.mock` factory) to intercept verifyIdToken.
 *
 * Because Vitest hoists vi.mock calls, you can't reference outer variables
 * inside the factory directly. Export the stub as a module-level function that
 * tests can reconfigure.
 */
export const mockState = {
    tokenToDecoded: new Map<string, DecodedIdToken>(),
    /** Simple default: any token verifies as a generic user. */
    defaultDecoded: null as DecodedIdToken | null,
};

export function setToken(token: string, decoded: DecodedIdToken): void {
    mockState.tokenToDecoded.set(token, decoded);
}

export function setDefaultToken(decoded: DecodedIdToken): void {
    mockState.defaultDecoded = decoded;
}

export function resetTokens(): void {
    mockState.tokenToDecoded.clear();
    mockState.defaultDecoded = null;
}

/**
 * The mocked implementation used by vi.mock in test files.
 */
export async function fakeVerifyIdToken(token: string): Promise<DecodedIdToken> {
    if (mockState.tokenToDecoded.has(token)) {
        return mockState.tokenToDecoded.get(token)!;
    }
    if (mockState.defaultDecoded) {
        return mockState.defaultDecoded;
    }
    const err = new Error('auth/invalid-id-token') as Error & { code: string };
    err.code = 'auth/invalid-id-token';
    throw err;
}

/**
 * Stub for deleteFirebaseUser. Tests can override.
 */
export const deletedFirebaseUids: string[] = [];

export async function fakeDeleteFirebaseUser(uid: string): Promise<void> {
    deletedFirebaseUids.push(uid);
}

export function resetFirebaseStubs(): void {
    resetTokens();
    deletedFirebaseUids.length = 0;
}

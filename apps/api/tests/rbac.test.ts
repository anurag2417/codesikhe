import { beforeEach, afterAll, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

import { prisma } from '@codesikhe/db';
import {
    fakeVerifyIdToken,
    fakeDeleteFirebaseUser,
    makeDecodedToken,
    resetFirebaseStubs,
    setToken,
} from './helpers/authStub.js';
import { buildTestApp } from './helpers/testApp.js';
import { createTestUser, resetDb } from './helpers/factories.js';

vi.mock('../src/lib/firebaseAdmin.js', () => ({
    verifyIdToken: (token: string) => fakeVerifyIdToken(token),
    deleteFirebaseUser: (uid: string) => fakeDeleteFirebaseUser(uid),
}));

const app = buildTestApp();

beforeEach(async () => {
    await resetDb();
    resetFirebaseStubs();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe('auth gating', () => {
    it('GET /users/me without a token → 401', async () => {
        const res = await request(app).get('/users/me');
        expect(res.status).toBe(401);
    });

    it('GET /users/me with an unknown token → 401', async () => {
        // No token registered — fakeVerifyIdToken throws auth/invalid-id-token
        const res = await request(app)
            .get('/users/me')
            .set('Authorization', 'Bearer never-seen-this-token');
        expect(res.status).toBe(401);
    });

    it('GET /users/me with a token but no DB row → 401', async () => {
        const decoded = makeDecodedToken({ uid: 'uid-nodb', email: 'nodb@example.test' });
        setToken('token-nodb', decoded);

        const res = await request(app).get('/users/me').set('Authorization', 'Bearer token-nodb');
        expect(res.status).toBe(401);
    });

    it('GET /users/me with a valid token and DB row → 200', async () => {
        const decoded = makeDecodedToken({ uid: 'uid-valid', email: 'valid@example.test' });
        setToken('token-valid', decoded);
        await createTestUser({
            firebaseUid: 'uid-valid',
            email: 'valid@example.test',
            displayName: 'Valid',
        });

        const res = await request(app).get('/users/me').set('Authorization', 'Bearer token-valid');
        expect(res.status).toBe(200);
        expect(res.body.user.email).toBe('valid@example.test');
    });

    it('disabled user → 401', async () => {
        const decoded = makeDecodedToken({ uid: 'uid-dis', email: 'dis@example.test' });
        setToken('token-dis', decoded);
        await createTestUser({
            firebaseUid: 'uid-dis',
            email: 'dis@example.test',
            isDisabled: true,
        });

        const res = await request(app).get('/users/me').set('Authorization', 'Bearer token-dis');
        expect(res.status).toBe(401);
    });
});

describe('PATCH /users/me', () => {
    it('rejects unverified email', async () => {
        const decoded = makeDecodedToken({
            uid: 'uid-unv',
            email: 'unv@example.test',
            email_verified: false,
        });
        setToken('token-unv', decoded);
        await createTestUser({
            firebaseUid: 'uid-unv',
            email: 'unv@example.test',
        });

        const res = await request(app)
            .patch('/users/me')
            .set('Authorization', 'Bearer token-unv')
            .send({ displayName: 'New Name' });
        expect(res.status).toBe(403);
    });

    it('updates displayName when verified', async () => {
        const decoded = makeDecodedToken({
            uid: 'uid-v',
            email: 'v@example.test',
            email_verified: true,
        });
        setToken('token-v', decoded);
        await createTestUser({
            firebaseUid: 'uid-v',
            email: 'v@example.test',
            displayName: 'Old Name',
        });

        const res = await request(app)
            .patch('/users/me')
            .set('Authorization', 'Bearer token-v')
            .send({ displayName: 'New Name' });
        expect(res.status).toBe(200);
        expect(res.body.user.displayName).toBe('New Name');
    });

    it('rejects invalid body (empty displayName)', async () => {
        const decoded = makeDecodedToken({
            uid: 'uid-iv',
            email: 'iv@example.test',
            email_verified: true,
        });
        setToken('token-iv', decoded);
        await createTestUser({ firebaseUid: 'uid-iv', email: 'iv@example.test' });

        const res = await request(app)
            .patch('/users/me')
            .set('Authorization', 'Bearer token-iv')
            .send({ displayName: '' });
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
});

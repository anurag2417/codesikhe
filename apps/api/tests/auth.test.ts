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
import { resetDb } from './helpers/factories.js';

// Mock the firebaseAdmin module BEFORE importing the app.
vi.mock('../src/lib/firebaseAdmin.js', () => ({
    verifyIdToken: (token: string) => fakeVerifyIdToken(token),
    deleteFirebaseUser: (uid: string) => fakeDeleteFirebaseUser(uid),
}));

// env.OWNER_EMAIL should be set in .env — tests will use it.

const app = buildTestApp();

beforeEach(async () => {
    await resetDb();
    resetFirebaseStubs();
});

afterAll(async () => {
    await prisma.$disconnect();
});

describe('POST /auth/session', () => {
    it('rejects with 401 if no Authorization header', async () => {
        const res = await request(app).post('/auth/session').send({});
        expect(res.status).toBe(401);
        expect(res.body.error.code).toBe('UNAUTHORIZED');
    });

    it('creates a STUDENT on first login', async () => {
        const decoded = makeDecodedToken({
            uid: 'uid-alice',
            email: 'alice@example.test',
            email_verified: true,
            name: 'Alice',
        });
        setToken('token-alice', decoded);

        const res = await request(app)
            .post('/auth/session')
            .set('Authorization', 'Bearer token-alice')
            .send({});

        expect(res.status).toBe(200);
        expect(res.body.created).toBe(true);
        expect(res.body.promotedToOwner).toBe(false);
        expect(res.body.user.role).toBe('STUDENT');
        expect(res.body.user.email).toBe('alice@example.test');
        expect(res.body.user.displayName).toBe('Alice');
    });

    it('does not overwrite role on second login, but refreshes displayName', async () => {
        const decoded = makeDecodedToken({
            uid: 'uid-bob',
            email: 'bob@example.test',
            email_verified: true,
            name: 'Bob',
        });
        setToken('token-bob', decoded);

        // First login
        const r1 = await request(app)
            .post('/auth/session')
            .set('Authorization', 'Bearer token-bob')
            .send({});
        expect(r1.body.created).toBe(true);

        // Simulate admin promoting Bob
        await prisma.user.update({
            where: { firebaseUid: 'uid-bob' },
            data: { role: 'EDITOR' },
        });

        // Second login with new displayName
        const r2 = await request(app)
            .post('/auth/session')
            .set('Authorization', 'Bearer token-bob')
            .send({ displayName: 'Bobby' });
        expect(r2.status).toBe(200);
        expect(r2.body.created).toBe(false);
        expect(r2.body.user.role).toBe('EDITOR'); // not reset to STUDENT
        expect(r2.body.user.displayName).toBe('Bobby'); // refreshed
    });

    it('promotes OWNER_EMAIL on first login only when email_verified', async () => {
        const ownerEmail = process.env.OWNER_EMAIL!;

        // Unverified — should NOT promote
        const unverified = makeDecodedToken({
            uid: 'uid-unverified-owner',
            email: ownerEmail,
            email_verified: false,
        });
        setToken('token-unverified', unverified);

        const r1 = await request(app)
            .post('/auth/session')
            .set('Authorization', 'Bearer token-unverified')
            .send({});
        expect(r1.status).toBe(200);
        expect(r1.body.user.role).toBe('STUDENT');
        expect(r1.body.promotedToOwner).toBe(false);

        // Clean slate
        await resetDb();
        resetFirebaseStubs();

        // Verified — should promote
        const verified = makeDecodedToken({
            uid: 'uid-verified-owner',
            email: ownerEmail,
            email_verified: true,
        });
        setToken('token-verified', verified);

        const r2 = await request(app)
            .post('/auth/session')
            .set('Authorization', 'Bearer token-verified')
            .send({});
        expect(r2.status).toBe(200);
        expect(r2.body.user.role).toBe('OWNER');
        expect(r2.body.promotedToOwner).toBe(true);
    });

    it('does not promote a second OWNER if one already exists', async () => {
        const ownerEmail = process.env.OWNER_EMAIL!;

        // First OWNER
        setToken(
            'token-owner-1',
            makeDecodedToken({
                uid: 'uid-owner-1',
                email: ownerEmail,
                email_verified: true,
            }),
        );
        await request(app)
            .post('/auth/session')
            .set('Authorization', 'Bearer token-owner-1')
            .send({});

        // Second login claiming the same OWNER_EMAIL but different uid
        // (e.g. an attacker who somehow controls the address, or a duplicate)
        setToken(
            'token-owner-2',
            makeDecodedToken({
                uid: 'uid-owner-2',
                email: ownerEmail,
                email_verified: true,
            }),
        );
        const r = await request(app)
            .post('/auth/session')
            .set('Authorization', 'Bearer token-owner-2')
            .send({});

        expect(r.status).toBe(409);
        expect(r.body.error.code).toBe('CONFLICT');
    });

    it('rejects a second login with the same email but different uid', async () => {
        const decoded = makeDecodedToken({ uid: 'uid-disabled', email: 'd@example.test' });
        setToken('token-disabled', decoded);

        // First login creates the user
        await request(app)
            .post('/auth/session')
            .set('Authorization', 'Bearer token-disabled')
            .send({});

        // Admin disables them
        await prisma.user.update({
            where: { firebaseUid: 'uid-disabled' },
            data: { isDisabled: true },
        });

        // Second login is rejected
        const r = await request(app)
            .post('/auth/session')
            .set('Authorization', 'Bearer token-disabled')
            .send({});

        expect(r.status).toBeGreaterThanOrEqual(400);
        expect(r.body.error).toBeDefined();
    });
});

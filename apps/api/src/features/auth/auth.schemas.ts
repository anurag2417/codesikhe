import { z } from 'zod';

/**
 * Body for POST /auth/session.
 *
 * The client sends its Firebase ID token in the Authorization header and a
 * small body with the user's self-reported profile info. Firebase already
 * holds displayName and photoURL, but we accept them here as a fallback
 * (some sign-in methods don't populate them).
 */
export const SessionBodySchema = z.object({
    displayName: z.string().min(1).max(80).optional(),
    photoUrl: z.string().url().max(500).optional(),
});

export type SessionBody = z.infer<typeof SessionBodySchema>;

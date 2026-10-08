import { z } from 'zod';

/**
 * Body for PATCH /users/me.
 * Only displayName is user-editable. Photo comes from Firebase.
 * Email changes go through Firebase; we don't handle them here.
 */
export const UpdateProfileBodySchema = z.object({
    displayName: z.string().trim().min(1).max(80),
});

export type UpdateProfileBody = z.infer<typeof UpdateProfileBodySchema>;

/**
 * Body for DELETE /users/me.
 * Requires the user to type the confirmation string to prevent accidents.
 */
export const DeleteAccountBodySchema = z.object({
    confirm: z.literal('DELETE', {
        message: 'Type DELETE exactly to confirm account deletion',
    }),
});

export type DeleteAccountBody = z.infer<typeof DeleteAccountBodySchema>;

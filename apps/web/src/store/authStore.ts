import { create } from 'zustand';
import type { User as FirebaseUser } from 'firebase/auth';

/**
 * User roles. Matches the Prisma Role enum and @codesikhe/shared.
 * Duplicated here to keep the web bundle free of server types.
 */
export type Role = 'STUDENT' | 'EDITOR' | 'SUPPORT' | 'OWNER';

/**
 * The API's User shape. Duplicated here (rather than imported from
 * @codesikhe/db) because the web bundle must not pull in Prisma types.
 * Keep in sync with the Prisma User model.
 */
export interface AppUser {
    id: string;
    firebaseUid: string;
    email: string;
    displayName: string | null;
    photoUrl: string | null;
    role: 'STUDENT' | 'EDITOR' | 'SUPPORT' | 'OWNER';
    isDisabled: boolean;
    xpTotal: number;
    currentStreak: number;
    longestStreak: number;
    lastActiveDate: string | null;
    createdAt: string;
    updatedAt: string;
}

export type AuthStatus =
    | 'idle' // no Firebase check yet
    | 'loading' // Firebase has a session, waiting on /auth/session
    | 'authenticated' // Firebase + API user both present
    | 'unauthenticated'; // Firebase has no session, or session sync failed

interface AuthState {
    status: AuthStatus;
    firebaseUser: FirebaseUser | null;
    user: AppUser | null;
    /** Set to true if the last API sync failed (e.g. network error). */
    syncError: string | null;

    setFirebaseUser: (u: FirebaseUser | null) => void;
    setAppUser: (u: AppUser | null) => void;
    setStatus: (s: AuthStatus) => void;
    setSyncError: (e: string | null) => void;
    clearSession: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    status: 'idle',
    firebaseUser: null,
    user: null,
    syncError: null,

    setFirebaseUser: (u) => set({ firebaseUser: u }),
    setAppUser: (u) => set({ user: u }),
    setStatus: (s) => set({ status: s }),
    setSyncError: (e) => set({ syncError: e }),

    clearSession: () =>
        set({
            status: 'unauthenticated',
            firebaseUser: null,
            user: null,
            syncError: null,
        }),
}));

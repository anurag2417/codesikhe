import {
    createUserWithEmailAndPassword,
    sendEmailVerification,
    sendPasswordResetEmail,
    signInWithEmailAndPassword,
    signInWithPopup,
    signInWithRedirect,
    signOut as firebaseSignOut,
    updateProfile,
} from 'firebase/auth';
import { firebaseAuth, googleProvider } from '@/config/firebase';

/**
 * Sign in with Google. Tries a popup first, falls back to a full-page
 * redirect if the popup is blocked (mobile Safari, some embedded webviews).
 */
export async function signInWithGoogle(): Promise<void> {
    try {
        await signInWithPopup(firebaseAuth, googleProvider);
    } catch (err) {
        const code = (err as { code?: string }).code;
        if (
            code === 'auth/popup-blocked' ||
            code === 'auth/popup-closed-by-user' ||
            code === 'auth/cancelled-popup-request'
        ) {
            // Fall back to redirect flow.
            await signInWithRedirect(firebaseAuth, googleProvider);
            return;
        }
        throw err;
    }
}

export async function signInWithEmail(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(firebaseAuth, email, password);
}

export async function registerWithEmail(
    email: string,
    password: string,
    displayName: string,
): Promise<void> {
    const cred = await createUserWithEmailAndPassword(firebaseAuth, email, password);
    if (displayName.trim()) {
        await updateProfile(cred.user, { displayName: displayName.trim() });
    }
    // Send the verification email. Firebase sends it; we don't need SMTP.
    await sendEmailVerification(cred.user);
}

export async function sendResetEmail(email: string): Promise<void> {
    await sendPasswordResetEmail(firebaseAuth, email);
}

export async function sendVerificationAgain(): Promise<void> {
    const user = firebaseAuth.currentUser;
    if (!user) throw new Error('Not signed in');
    await sendEmailVerification(user);
}

export async function signOut(): Promise<void> {
    await firebaseSignOut(firebaseAuth);
}

/**
 * Translate Firebase auth error codes to human-readable messages.
 */
export function authErrorMessage(err: unknown): string {
    const code = (err as { code?: string }).code ?? '';
    switch (code) {
        case 'auth/invalid-email':
            return 'That email address is not valid.';
        case 'auth/user-disabled':
            return 'This account has been disabled.';
        case 'auth/user-not-found':
            return 'No account exists with that email.';
        case 'auth/wrong-password':
        case 'auth/invalid-credential':
            return 'Incorrect email or password.';
        case 'auth/email-already-in-use':
            return 'An account already exists with that email.';
        case 'auth/weak-password':
            return 'Password should be at least 6 characters.';
        case 'auth/too-many-requests':
            return 'Too many attempts. Try again in a few minutes.';
        case 'auth/network-request-failed':
            return 'Network error. Check your connection.';
        case 'auth/popup-blocked':
            return 'Your browser blocked the sign-in popup. Trying a different method…';
        case 'auth/operation-not-allowed':
            return 'This sign-in method is not enabled.';
        default:
            return err instanceof Error ? err.message : 'Something went wrong. Try again.';
    }
}

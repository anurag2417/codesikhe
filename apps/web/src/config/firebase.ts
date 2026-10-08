import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
    browserPopupRedirectResolver,
    browserLocalPersistence,
    getAuth,
    GoogleAuthProvider,
    setPersistence,
    type Auth,
} from 'firebase/auth';
import { env } from './env';

/**
 * Firebase web SDK singleton. Initializes once on import.
 *
 * Persistence is set to LOCAL so users stay signed in across tabs and
 * browser restarts. If you later need "remember me" semantics, move
 * setPersistence into the sign-in flow.
 */

const app: FirebaseApp = initializeApp({
    apiKey: env.FIREBASE_API_KEY,
    authDomain: env.FIREBASE_AUTH_DOMAIN,
    projectId: env.FIREBASE_PROJECT_ID,
    appId: env.FIREBASE_APP_ID,
});

export const firebaseAuth: Auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

// Persistence is async but we don't need to await it for the app to work —
// the next auth state change reflects it. Errors here are non-fatal (private
// browsing modes may block local storage).
void setPersistence(firebaseAuth, browserLocalPersistence).catch(() => {
    // Silently fall back to Firebase's default (session) persistence.
});

export { browserPopupRedirectResolver };
export { app as firebaseApp };

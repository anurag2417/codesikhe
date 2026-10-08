import { useSyncExternalStore } from 'react';

/**
 * Subscribe to a CSS media query. Returns true when it matches.
 *
 * Uses useSyncExternalStore so the initial render is correct on the server
 * and the browser, with no post-mount state update.
 */
export function useMediaQuery(query: string): boolean {
    function subscribe(callback: () => void): () => void {
        if (typeof window === 'undefined') return () => {};
        const mql = window.matchMedia(query);
        mql.addEventListener('change', callback);
        return () => mql.removeEventListener('change', callback);
    }

    function getSnapshot(): boolean {
        if (typeof window === 'undefined') return false;
        return window.matchMedia(query).matches;
    }

    function getServerSnapshot(): boolean {
        return false;
    }

    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

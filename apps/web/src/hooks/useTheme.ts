import { useEffect } from 'react';
import { useUiStore } from '@/store/uiStore';

/**
 * Applies the current theme to <html class="..."> and keeps it in sync
 * across tabs when localStorage changes.
 */
export function useTheme(): void {
    const theme = useUiStore((s) => s.theme);

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [theme]);

    useEffect(() => {
        function onStorage(e: StorageEvent): void {
            if (e.key === 'codesikhe.theme' && (e.newValue === 'dark' || e.newValue === 'light')) {
                useUiStore.getState().setTheme(e.newValue);
            }
        }
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);
}

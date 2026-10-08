import { create } from 'zustand';

export type Theme = 'dark' | 'light';

interface UiState {
    theme: Theme;
    sidebarOpen: boolean;
    setTheme: (t: Theme) => void;
    toggleTheme: () => void;
    setSidebarOpen: (open: boolean) => void;
    toggleSidebar: () => void;
}

const THEME_STORAGE_KEY = 'codesikhe.theme';

function readStoredTheme(): Theme {
    if (typeof window === 'undefined') return 'dark';
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'light' ? 'light' : 'dark';
}

export const useUiStore = create<UiState>((set, get) => ({
    theme: readStoredTheme(),
    sidebarOpen: false,

    setTheme: (theme) => {
        window.localStorage.setItem(THEME_STORAGE_KEY, theme);
        set({ theme });
    },

    toggleTheme: () => {
        const next: Theme = get().theme === 'dark' ? 'light' : 'dark';
        window.localStorage.setItem(THEME_STORAGE_KEY, next);
        set({ theme: next });
    },

    setSidebarOpen: (sidebarOpen) => set({ sidebarOpen }),
    toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
}));

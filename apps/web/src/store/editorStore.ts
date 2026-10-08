import { create } from 'zustand';
import type { RuntimeLanguage } from '@/runtime/runnerClient';

type CodeMap = Record<string, Record<RuntimeLanguage, string>>;

interface EditorState {
    /** Key is a "scope id" (problem code, "playground", etc). */
    codeByScope: CodeMap;
    /** Language preference — global, not per-scope. */
    language: RuntimeLanguage;
    /** Standard input text for the current run. */
    stdin: string;

    setCode: (scope: string, lang: RuntimeLanguage, code: string) => void;
    getCode: (scope: string, lang: RuntimeLanguage) => string | undefined;
    setLanguage: (lang: RuntimeLanguage) => void;
    setStdin: (stdin: string) => void;
    clearScope: (scope: string) => void;
}

const LANGUAGE_STORAGE_KEY = 'codesikhe.language';

function readStoredLanguage(): RuntimeLanguage {
    if (typeof window === 'undefined') return 'PYTHON';
    const raw = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return raw === 'RUBY' ? 'RUBY' : 'PYTHON';
}

export const useEditorStore = create<EditorState>((set, get) => ({
    codeByScope: {},
    language: readStoredLanguage(),
    stdin: '',

    setCode: (scope, lang, code) =>
        set((s) => ({
            codeByScope: {
                ...s.codeByScope,
                [scope]: {
                    PYTHON: s.codeByScope[scope]?.PYTHON ?? '',
                    RUBY: s.codeByScope[scope]?.RUBY ?? '',
                    [lang]: code,
                },
            },
        })),

    getCode: (scope, lang) => get().codeByScope[scope]?.[lang],

    setLanguage: (language) => {
        if (typeof window !== 'undefined') {
            window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
        }
        set({ language });
    },

    setStdin: (stdin) => set({ stdin }),

    clearScope: (scope) =>
        set((s) => {
            const next = { ...s.codeByScope };
            delete next[scope];
            return { codeByScope: next };
        }),
}));

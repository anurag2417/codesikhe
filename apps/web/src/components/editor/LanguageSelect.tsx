import { useEditorStore } from '@/store/editorStore';
import type { RuntimeLanguage } from '@/runtime/runnerClient';

interface Props {
    disabled?: boolean;
}

export function LanguageSelect({ disabled }: Props) {
    const language = useEditorStore((s) => s.language);
    const setLanguage = useEditorStore((s) => s.setLanguage);

    return (
        <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as RuntimeLanguage)}
            disabled={disabled}
            className="h-8 rounded-md border border-input bg-transparent px-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
            aria-label="Programming language"
        >
            <option value="PYTHON">Python</option>
            <option value="RUBY">Ruby</option>
        </select>
    );
}

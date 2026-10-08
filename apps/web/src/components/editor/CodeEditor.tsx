import { useMemo } from 'react';
import CodeMirror, { EditorView, keymap } from '@uiw/react-codemirror';
import { python } from '@codemirror/lang-python';
import { StreamLanguage } from '@codemirror/language';
import { ruby } from '@codemirror/legacy-modes/mode/ruby';
import { oneDark } from '@codemirror/theme-one-dark';
import { defaultKeymap, indentWithTab } from '@codemirror/commands';
import type { RuntimeLanguage } from '@/runtime/runnerClient';

interface Props {
    language: RuntimeLanguage;
    value: string;
    onChange: (value: string) => void;
    readOnly?: boolean;
    height?: string;
}

export function CodeEditor({
    language,
    value,
    onChange,
    readOnly = false,
    height = '400px',
}: Props) {
    const extensions = useMemo(() => {
        const base = [keymap.of([...defaultKeymap, indentWithTab]), EditorView.lineWrapping];
        if (language === 'PYTHON') {
            return [...base, python()];
        }
        return [...base, StreamLanguage.define(ruby)];
    }, [language]);

    return (
        <div className="rounded-md border border-border overflow-hidden">
            <CodeMirror
                value={value}
                height={height}
                theme={oneDark}
                extensions={extensions}
                onChange={onChange}
                readOnly={readOnly}
                basicSetup={{
                    lineNumbers: true,
                    highlightActiveLineGutter: true,
                    highlightActiveLine: true,
                    foldGutter: true,
                    bracketMatching: true,
                    autocompletion: true,
                    closeBrackets: true,
                    indentOnInput: true,
                    tabSize: 4,
                }}
            />
        </div>
    );
}

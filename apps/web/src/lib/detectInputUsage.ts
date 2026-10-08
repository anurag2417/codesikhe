import type { RuntimeLanguage } from '@/runtime/runnerClient';

/**
 * Detects whether the given code likely reads from stdin, based on simple
 * textual patterns. Deliberately heuristic — false positives are OK (we
 * only show a modal reminder), false negatives mean we miss a chance to help.
 */
export function codeReadsInput(code: string, language: RuntimeLanguage): boolean {
    if (!code.trim()) return false;

    // Strip comments so we don't match input() mentioned in a comment.
    const stripped = stripComments(code, language);

    if (language === 'PYTHON') {
        return /\binput\s*\(/.test(stripped) || /\bsys\.stdin\b/.test(stripped);
    }

    // Ruby
    return /\bgets\b/.test(stripped) || /\bSTDIN\b/.test(stripped) || /\$stdin\b/.test(stripped);
}

function stripComments(code: string, language: RuntimeLanguage): string {
    if (language === 'PYTHON') {
        // Remove # to end-of-line, but not inside string literals. A true
        // parser is overkill; this handles the common cases.
        return code
            .split('\n')
            .map((line) => {
                // Find first # that isn't inside a quote on this line.
                let inSingle = false;
                let inDouble = false;
                for (let i = 0; i < line.length; i++) {
                    const c = line[i];
                    if (c === "'" && !inDouble) inSingle = !inSingle;
                    else if (c === '"' && !inSingle) inDouble = !inDouble;
                    else if (c === '#' && !inSingle && !inDouble) return line.slice(0, i);
                }
                return line;
            })
            .join('\n');
    }

    // Ruby: # to end of line. Same heuristic.
    return code
        .split('\n')
        .map((line) => {
            let inSingle = false;
            let inDouble = false;
            for (let i = 0; i < line.length; i++) {
                const c = line[i];
                if (c === "'" && !inDouble) inSingle = !inSingle;
                else if (c === '"' && !inSingle) inDouble = !inDouble;
                else if (c === '#' && !inSingle && !inDouble) return line.slice(0, i);
            }
            return line;
        })
        .join('\n');
}

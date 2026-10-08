/**
 * Output normalization for the judge.
 *
 * Rules (per PLAN.md §7 Phase 5):
 *   - CRLF → LF
 *   - Trim trailing whitespace on every line
 *   - Trim trailing blank lines at the end of the output
 *   - Trim leading blank lines at the start
 */

export function normalizeOutput(raw: string): string {
    // Normalize line endings.
    let s = raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

    // Split, strip trailing whitespace from each line.
    const lines = s.split('\n').map((line) => line.replace(/[ \t]+$/g, ''));

    // Drop leading blank lines.
    let start = 0;
    while (start < lines.length && lines[start] === '') start++;

    // Drop trailing blank lines.
    let end = lines.length;
    while (end > start && lines[end - 1] === '') end--;

    const trimmed = lines.slice(start, end);
    s = trimmed.join('\n');

    return s;
}

/**
 * Normalize a single line — used when comparing per-line (rare).
 */
export function normalizeLine(line: string): string {
    return line.replace(/\r/g, '').replace(/[ \t]+$/g, '');
}

import { normalizeOutput } from './normalize.js';

export interface CompareOptions {
    numericTolerance?: boolean;
    tolerance?: number;
}

/**
 * Compares expected vs actual output after normalization.
 *
 * If numericTolerance is true, whitespace-separated tokens that both parse
 * as finite numbers are compared with tolerance. Other tokens must match
 * exactly after normalization.
 */
export function compareOutput(
    expected: string,
    actual: string,
    options: CompareOptions = {},
): boolean {
    const e = normalizeOutput(expected);
    const a = normalizeOutput(actual);

    if (!options.numericTolerance) {
        return e === a;
    }

    const eLines = e.split('\n');
    const aLines = a.split('\n');
    if (eLines.length !== aLines.length) return false;

    const tol = options.tolerance ?? 1e-6;

    for (let i = 0; i < eLines.length; i++) {
        const eLine = eLines[i]!;
        const aLine = aLines[i]!;
        if (!compareLine(eLine, aLine, tol)) return false;
    }

    return true;
}

function compareLine(expected: string, actual: string, tol: number): boolean {
    const eTokens = expected.split(/\s+/);
    const aTokens = actual.split(/\s+/);

    if (eTokens.length !== aTokens.length) return false;

    for (let i = 0; i < eTokens.length; i++) {
        const et = eTokens[i]!;
        const at = aTokens[i]!;
        if (et === at) continue;

        const en = Number(et);
        const an = Number(at);
        if (Number.isFinite(en) && Number.isFinite(an)) {
            if (Math.abs(en - an) <= tol) continue;
        }

        return false;
    }

    return true;
}

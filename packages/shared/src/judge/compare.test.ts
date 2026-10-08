import { describe, expect, it } from 'vitest';
import { compareOutput } from './compare.js';

describe('compareOutput (exact)', () => {
    it('matches identical strings', () => {
        expect(compareOutput('hello', 'hello')).toBe(true);
    });

    it('ignores trailing newlines', () => {
        expect(compareOutput('hello\n', 'hello')).toBe(true);
    });

    it('ignores trailing spaces on lines', () => {
        expect(compareOutput('a\nb', 'a   \nb\t')).toBe(true);
    });

    it('distinguishes interior differences', () => {
        expect(compareOutput('a\nb', 'a\nc')).toBe(false);
    });

    it('distinguishes leading whitespace on lines', () => {
        expect(compareOutput('a\nb', 'a\n b')).toBe(false);
    });
});

describe('compareOutput (numeric tolerance)', () => {
    it('matches numbers within tolerance', () => {
        expect(
            compareOutput('3.14159', '3.14160', { numericTolerance: true, tolerance: 1e-3 }),
        ).toBe(true);
    });

    it('rejects numbers outside tolerance', () => {
        expect(compareOutput('3.14', '3.20', { numericTolerance: true, tolerance: 1e-3 })).toBe(
            false,
        );
    });

    it('handles multi-token lines', () => {
        expect(
            compareOutput('1.0 2.0 3.0', '1.0001 2.0001 3.0001', {
                numericTolerance: true,
                tolerance: 1e-2,
            }),
        ).toBe(true);
    });

    it('falls back to exact match for non-numeric tokens', () => {
        expect(
            compareOutput('hello 1.0', 'world 1.0', {
                numericTolerance: true,
                tolerance: 1e-2,
            }),
        ).toBe(false);
    });

    it('handles negative numbers', () => {
        expect(
            compareOutput('-1.5 -2.5', '-1.5001 -2.5001', {
                numericTolerance: true,
                tolerance: 1e-2,
            }),
        ).toBe(true);
    });

    it('handles scientific notation', () => {
        expect(compareOutput('1e-5', '0.00001', { numericTolerance: true, tolerance: 1e-9 })).toBe(
            true,
        );
    });

    it('rejects lines with different token counts', () => {
        expect(compareOutput('1.0 2.0', '1.0', { numericTolerance: true, tolerance: 1e-2 })).toBe(
            false,
        );
    });
});

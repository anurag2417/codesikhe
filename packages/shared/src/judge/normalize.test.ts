import { describe, expect, it } from 'vitest';
import { normalizeOutput, normalizeLine } from './normalize.js';

describe('normalizeOutput', () => {
    it('converts CRLF to LF', () => {
        expect(normalizeOutput('a\r\nb\r\nc')).toBe('a\nb\nc');
    });

    it('converts bare CR to LF', () => {
        expect(normalizeOutput('a\rb\rc')).toBe('a\nb\nc');
    });

    it('strips trailing whitespace on each line', () => {
        expect(normalizeOutput('a   \nb\t\t\nc')).toBe('a\nb\nc');
    });

    it('drops trailing blank lines', () => {
        expect(normalizeOutput('a\nb\n\n\n')).toBe('a\nb');
    });

    it('drops leading blank lines', () => {
        expect(normalizeOutput('\n\na\nb')).toBe('a\nb');
    });

    it('preserves interior blank lines', () => {
        expect(normalizeOutput('a\n\nb')).toBe('a\n\nb');
    });

    it('handles the empty string', () => {
        expect(normalizeOutput('')).toBe('');
    });

    it('handles an all-whitespace string', () => {
        expect(normalizeOutput('   \n\t\n  \n')).toBe('');
    });

    it('is idempotent', () => {
        const input = '  a  \r\n\r\nb   \n\n';
        const once = normalizeOutput(input);
        const twice = normalizeOutput(once);
        expect(twice).toBe(once);
    });
});

describe('normalizeLine', () => {
    it('strips CR and trailing whitespace', () => {
        expect(normalizeLine('hello  \r')).toBe('hello');
    });

    it('does not trim leading whitespace', () => {
        expect(normalizeLine('   hello')).toBe('   hello');
    });
});

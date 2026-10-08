/**
 * Small formatting helpers used across the app.
 */

export function formatDate(input: string | Date, locale = 'en-IN'): string {
    const d = typeof input === 'string' ? new Date(input) : input;
    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
    }).format(d);
}

export function formatDateTime(input: string | Date, locale = 'en-IN'): string {
    const d = typeof input === 'string' ? new Date(input) : input;
    return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(d);
}

export function formatRelative(input: string | Date): string {
    const d = typeof input === 'string' ? new Date(input) : input;
    const diffMs = Date.now() - d.getTime();
    const sec = Math.floor(diffMs / 1000);
    const min = Math.floor(sec / 60);
    const hour = Math.floor(min / 60);
    const day = Math.floor(hour / 24);

    if (sec < 60) return 'just now';
    if (min < 60) return `${min} min ago`;
    if (hour < 24) return `${hour} hr ago`;
    if (day < 30) return `${day} day${day === 1 ? '' : 's'} ago`;
    return formatDate(d);
}

export function initials(name: string | null | undefined): string {
    if (!name) return '?';
    const parts = name.trim().split(/\s+/);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
    return (parts[0]![0]! + parts[parts.length - 1]![0]!).toUpperCase();
}

import { firebaseAuth } from '@/config/firebase';
import { env } from '@/config/env';
import { useAuthStore } from '@/store/authStore';

export class ApiError extends Error {
    constructor(
        public readonly status: number,
        public readonly code: string,
        message: string,
        public readonly requestId?: string,
        public readonly details?: unknown,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
    body?: unknown;
    /** Skip attaching the auth token (for public endpoints). */
    anonymous?: boolean;
}

interface ApiErrorBody {
    error?: {
        code?: string;
        message?: string;
        requestId?: string;
        details?: unknown;
    };
}

async function getToken(): Promise<string | null> {
    const user = firebaseAuth.currentUser;
    if (!user) return null;
    try {
        return await user.getIdToken();
    } catch {
        return null;
    }
}

/**
 * Perform a fetch against the API with:
 *   - JSON body serialization
 *   - Auth token attachment (unless `anonymous`)
 *   - Consistent error shape → ApiError
 *   - Automatic sign-out on 401 (with the store notified)
 */
export async function apiFetch<T = unknown>(
    path: string,
    options: RequestOptions = {},
): Promise<T> {
    const { body, anonymous, headers: rawHeaders, ...rest } = options;

    const headers = new Headers(rawHeaders);
    if (body !== undefined && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }
    headers.set('Accept', 'application/json');

    if (!anonymous) {
        const token = await getToken();
        if (token) {
            headers.set('Authorization', `Bearer ${token}`);
        }
    }

    const url = path.startsWith('http') ? path : `${env.API_URL}${path}`;

    const response = await fetch(url, {
        ...rest,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    // No content
    if (response.status === 204) {
        return undefined as T;
    }

    const text = await response.text();
    let parsed: unknown = undefined;
    if (text) {
        try {
            parsed = JSON.parse(text);
        } catch {
            parsed = { error: { code: 'PARSE_ERROR', message: text } };
        }
    }

    if (!response.ok) {
        const errBody = parsed as ApiErrorBody | undefined;
        const err = new ApiError(
            response.status,
            errBody?.error?.code ?? 'HTTP_ERROR',
            errBody?.error?.message ?? response.statusText,
            errBody?.error?.requestId,
            errBody?.error?.details,
        );

        // A 401 on an authenticated request means our token is no longer valid.
        // Clear the local auth state; the router will redirect to /login.
        if (response.status === 401 && !anonymous) {
            useAuthStore.getState().clearSession();
        }

        throw err;
    }

    return parsed as T;
}

/** Convenience wrappers. */
export const api = {
    get: <T>(path: string, options?: RequestOptions) =>
        apiFetch<T>(path, { ...options, method: 'GET' }),
    post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        apiFetch<T>(path, { ...options, method: 'POST', body }),
    patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        apiFetch<T>(path, { ...options, method: 'PATCH', body }),
    delete: <T>(path: string, body?: unknown, options?: RequestOptions) =>
        apiFetch<T>(path, { ...options, method: 'DELETE', body }),
};

import rateLimit, { ipKeyGenerator, type RateLimitRequestHandler } from 'express-rate-limit';
import type { Request } from 'express';
import { env } from '../config/env.js';

// In-memory store is fine at this scale: counters reset on each deploy and
// don't share across instances. If we scale out horizontally, swap to a
// Redis store.

const common = {
    standardHeaders: 'draft-7' as const,
    legacyHeaders: false,
    // In development, disable rate limiting so we don't lock ourselves out.
    skip: () => env.NODE_ENV === 'development',
};

/**
 * Per-user key when authenticated, otherwise per-IP with IPv6 normalization.
 */
function userOrIp(req: Request): string {
    if (req.user?.id) return `user:${req.user.id}`;
    // ipKeyGenerator handles IPv6 subnet normalization so users behind the same
    // /64 can't trivially rotate addresses to bypass the limit.
    return ipKeyGenerator(req.ip ?? '');
}

/**
 * Loose global limiter. Applied to all routes. Guard against runaway clients.
 */
export const globalLimiter: RateLimitRequestHandler = rateLimit({
    ...common,
    windowMs: 60 * 1000,
    limit: 300,
    message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many requests' } },
});

/**
 * Auth session creation. Firebase does the heavy lifting; we only write a
 * User row on first login. Generous because shared NAT / college Wi-Fi can
 * send many requests from one IP.
 */
export const authLimiter: RateLimitRequestHandler = rateLimit({
    ...common,
    windowMs: 15 * 60 * 1000,
    limit: 200,
    message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many auth requests' } },
});

/**
 * Profile updates. Per-user when authenticated, falls back to per-IP.
 */
export const profileUpdateLimiter: RateLimitRequestHandler = rateLimit({
    ...common,
    windowMs: 60 * 60 * 1000,
    limit: 30,
    keyGenerator: userOrIp,
    message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many profile updates' } },
});

/**
 * Account deletion. Destructive, so very tight.
 */
export const accountDeleteLimiter: RateLimitRequestHandler = rateLimit({
    ...common,
    windowMs: 24 * 60 * 60 * 1000,
    limit: 3,
    keyGenerator: userOrIp,
    message: { error: { code: 'TOO_MANY_REQUESTS', message: 'Too many deletion attempts' } },
});

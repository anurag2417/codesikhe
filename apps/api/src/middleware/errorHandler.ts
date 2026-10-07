import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

interface ErrorBody {
    error: {
        code: string;
        message: string;
        details?: unknown;
        requestId?: string;
    };
}

function requestIdOf(req: Request): string | undefined {
    const id: unknown = req.id;
    if (typeof id === 'string') return id;
    if (typeof id === 'number') return String(id);
    if (id && typeof id === 'object' && 'toString' in id) return String(id);
    return undefined;
}

export function errorHandler(
    err: unknown,
    req: Request,
    res: Response<ErrorBody>,
    _next: NextFunction,
): void {
    const requestId = requestIdOf(req);

    if (err instanceof ZodError) {
        res.status(400).json({
            error: {
                code: 'VALIDATION_ERROR',
                message: 'Invalid request',
                details: err.issues.map((i) => ({ path: i.path, message: i.message })),
                requestId,
            },
        });
        return;
    }

    if (err instanceof AppError) {
        if (err.statusCode >= 500) {
            logger.error({ err, requestId }, err.message);
        } else {
            logger.warn({ code: err.code, requestId }, err.message);
        }
        res.status(err.statusCode).json({
            error: {
                code: err.code,
                message: err.message,
                details: err.details,
                requestId,
            },
        });
        return;
    }

    const message = err instanceof Error ? err.message : 'Unknown error';
    logger.error({ err, requestId }, 'Unhandled error');

    res.status(500).json({
        error: {
            code: 'INTERNAL_ERROR',
            message: env.NODE_ENV === 'production' ? 'Internal server error' : message,
            requestId,
        },
    });
}

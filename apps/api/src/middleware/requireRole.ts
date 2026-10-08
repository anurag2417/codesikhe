import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { Role } from '@codesikhe/shared';
import { ForbiddenError, UnauthorizedError } from '../lib/errors.js';

/**
 * Role gate. Usage:
 *   router.post('/admin/thing', authenticate, requireRole('EDITOR', 'OWNER'), handler)
 *
 * Must run AFTER authenticate.
 */
export function requireRole(...allowed: Role[]): RequestHandler {
    return (req: Request, _res: Response, next: NextFunction): void => {
        if (!req.user) {
            next(new UnauthorizedError('Not authenticated'));
            return;
        }

        if (!allowed.includes(req.user.role as Role)) {
            next(new ForbiddenError('Insufficient role'));
            return;
        }

        next();
    };
}

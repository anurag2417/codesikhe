import type { NextFunction, Request, RequestHandler, Response } from 'express';

// Express 5 forwards async errors automatically, but this keeps our routes
// uniform and lets us return a typed handler.
export function asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
    return (req, res, next) => {
        void Promise.resolve(fn(req, res, next)).catch(next);
    };
}

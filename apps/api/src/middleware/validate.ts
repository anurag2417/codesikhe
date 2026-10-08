import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodTypeAny, z } from 'zod';

interface Schemas {
    body?: ZodTypeAny;
    query?: ZodTypeAny;
    params?: ZodTypeAny;
}

/**
 * Validates req.body, req.query, or req.params against a zod schema.
 * On success, replaces the raw values with the parsed (and possibly coerced) ones.
 * On failure, throws ZodError which errorHandler turns into a 400.
 *
 * Usage:
 *   router.post('/thing', validate({ body: CreateThingSchema }), handler)
 */
export function validate(schemas: Schemas): RequestHandler {
    return (req: Request, _res: Response, next: NextFunction): void => {
        try {
            if (schemas.body) {
                req.body = schemas.body.parse(req.body) as z.infer<typeof schemas.body>;
            }
            if (schemas.query) {
                // Express 5 makes req.query read-only. We mutate the parsed result's
                // contents in place instead of reassigning.
                const parsed = schemas.query.parse(req.query);
                Object.keys(req.query).forEach(
                    (k) => delete (req.query as Record<string, unknown>)[k],
                );
                Object.assign(req.query, parsed);
            }
            if (schemas.params) {
                const parsed = schemas.params.parse(req.params);
                Object.assign(req.params, parsed);
            }
            next();
        } catch (err) {
            next(err);
        }
    };
}

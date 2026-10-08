import type { User } from '@codesikhe/db';

declare global {
    namespace Express {
        interface Request {
            /** Set by requestId middleware. Always present. */
            id: string;

            /**
             * Set by authenticate middleware. Present only on routes that use it.
             * Do not read this in routes that don't require auth.
             */
            user?: User;
        }
    }
}

export {};

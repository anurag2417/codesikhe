declare global {
    namespace Express {
        interface Request {
            id: string;
            /** Populated by authenticate in Phase 3. */
            user?: unknown;
        }
    }
}
export {};

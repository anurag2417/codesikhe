import { Router } from 'express';
import { APP_NAME, API_VERSION } from '../../config/constants.js';
import { env } from '../../config/env.js';

export const healthRouter: Router = Router();

healthRouter.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        name: APP_NAME,
        version: API_VERSION,
        env: env.NODE_ENV,
        time: new Date().toISOString(),
    });
});

import { Router } from 'express';
import { authRouter } from './features/auth/auth.routes.js';
import { healthRouter } from './features/health/health.routes.js';
import { usersRouter } from './features/users/users.routes.js';
import { globalLimiter } from './middleware/rateLimit.js';

export const router: Router = Router();

router.use(globalLimiter);
router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);

import { Router } from 'express';
import { authRouter } from './features/auth/auth.routes.js';
import { catalogRouter } from './features/catalog/catalog.routes.js';
import { enrollmentsRouter } from './features/enrollments/enrollments.routes.js';
import { followsRouter } from './features/follows/follows.routes.js';
import { healthRouter } from './features/health/health.routes.js';
import { itemsRouter } from './features/items/items.routes.js';
import { problemsRouter } from './features/problems/problems.routes.js';
import { progressRouter } from './features/progress/progress.routes.js';
import { usersRouter } from './features/users/users.routes.js';
import { globalLimiter } from './middleware/rateLimit.js';

export const router: Router = Router();

router.use(globalLimiter);
router.use(healthRouter);
router.use(authRouter);
router.use(usersRouter);
router.use(catalogRouter);
router.use(enrollmentsRouter);
router.use(progressRouter);
router.use(followsRouter);
router.use(itemsRouter);
router.use(problemsRouter);

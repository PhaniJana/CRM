import { Router } from 'express';
import { getDashboardStats, getPipelineStats } from '../controllers/Dashboard.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const dashboardRouter = Router();

dashboardRouter.get('/', protect, requireAdmin, getDashboardStats);
dashboardRouter.get('/pipeline', protect, requireAdmin, getPipelineStats);

export default dashboardRouter;

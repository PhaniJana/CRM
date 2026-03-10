import { Router } from 'express';
import { getLeadActivities } from '../controllers/Activities.js';
import { protect } from '../middleware/auth.js';

const activitiesRouter = Router();

activitiesRouter.get('/lead/:id', protect, getLeadActivities);

export default activitiesRouter;

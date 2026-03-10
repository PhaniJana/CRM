import { Router } from 'express';
import { getAllVisits, scheduleVisit, updateVisit } from '../controllers/Visits.js';
import { protect } from '../middleware/auth.js';

const visitsRouter = Router();

visitsRouter.post('/', protect, scheduleVisit);
visitsRouter.get('/', protect, getAllVisits);
visitsRouter.put('/:id', protect, updateVisit);

export default visitsRouter;

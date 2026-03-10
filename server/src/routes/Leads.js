import { Router } from 'express';
import {
  addLeadNote,
  assignLeadToAgent,
  createLead,
  deleteLead,
  getAllLeads,
  getLeadById,
  updateLeadStatus,
} from '../controllers/Leads.js';
import { getVisitsForLead } from '../controllers/Visits.js';
import { getLeadActivities } from '../controllers/Activities.js';
import { protect, requireAdmin } from '../middleware/auth.js';

const leadsRouter = Router();

leadsRouter.post('/', createLead);
leadsRouter.get('/', protect, getAllLeads);
leadsRouter.get('/:id', protect, getLeadById);
leadsRouter.put('/:id/status', protect, updateLeadStatus);
leadsRouter.put('/:id/assign', protect, requireAdmin, assignLeadToAgent);
leadsRouter.post('/:id/notes', protect, addLeadNote);
leadsRouter.delete('/:id', protect, requireAdmin, deleteLead);
leadsRouter.get('/:id/visits', protect, getVisitsForLead);
leadsRouter.get('/:id/activities', protect, getLeadActivities);

export default leadsRouter;

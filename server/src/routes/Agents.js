import { Router } from 'express';
import {
  createAgent,
  deleteAgent,
  getAgentLeads,
  getAllAgents,
  updateAgent,
} from '../controllers/Agents.js';
import { protect, requireAdmin, requireSelfOrAdmin } from '../middleware/auth.js';

const agentsRouter = Router();

agentsRouter.post('/', protect, requireAdmin, createAgent);
agentsRouter.get('/', protect, requireAdmin, getAllAgents);
agentsRouter.get('/:id/leads', protect, requireSelfOrAdmin('id'), getAgentLeads);
agentsRouter.put('/:id', protect, requireAdmin, updateAgent);
agentsRouter.delete('/:id', protect, requireAdmin, deleteAgent);

export default agentsRouter;

import { Activity } from '../models/Activities.js';
import { Lead } from '../models/LeadesModel.js';

export const getLeadActivities = async (req, res) => {
  try {
    const { id } = req.params;

    const lead = await Lead.findById(id).select('_id assignedTo');
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const canAccess =
      req.user?.role === 'admin' || String(lead.assignedTo || '') === String(req.user?._id || '');
    if (!canAccess) {
      return res.status(403).json({ message: 'You do not have access to this lead' });
    }

    const activities = await Activity.find({ lead: id })
      .populate('agent', '-password')
      .sort({ createdAt: 1 });

    return res.status(200).json({ data: activities });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch activities' });
  }
};

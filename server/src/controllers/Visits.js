import { Visit } from '../models/VisitsModel.js';
import { Lead } from '../models/LeadesModel.js';
import { Agent } from '../models/AgentsModel.js';
import { Activity } from '../models/Activities.js';

const createActivity = async ({ leadId, agentId = null, action, metadata = {} }) => {
  await Activity.create({ lead: leadId, agent: agentId, action, metadata });
};

const canAccessLead = (leadDoc, user) =>
  user?.role === 'admin' || String(leadDoc.assignedTo || '') === String(user?._id || '');

export const scheduleVisit = async (req, res) => {
  try {
    const { lead, agent, property_name, visit_date } = req.body;

    if (!lead || !agent || !property_name || !visit_date) {
      return res.status(400).json({ message: 'lead, agent, property_name and visit_date are required' });
    }

    const [leadDoc, agentDoc] = await Promise.all([
      Lead.findById(lead),
      Agent.findOne({ _id: agent, active: true }),
    ]);

    if (!leadDoc) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    if (!agentDoc) {
      return res.status(404).json({ message: 'Active agent not found' });
    }

    if (!canAccessLead(leadDoc, req.user)) {
      return res.status(403).json({ message: 'You do not have access to this lead' });
    }

    if (req.user?.role === 'agent' && String(agent) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Agents can only schedule visits for themselves' });
    }

    const visit = await Visit.create({
      lead,
      agent,
      property_name,
      visit_date,
      visit_status: 'Scheduled',
    });

    await Promise.all([
      Lead.findByIdAndUpdate(lead, { status: 'Visit Scheduled' }),
      createActivity({
        leadId: lead,
        agentId: agent,
        action: 'Visit Scheduled',
        metadata: { visitId: visit._id, property_name, visit_date },
      }),
    ]);

    const populatedVisit = await Visit.findById(visit._id)
      .populate('lead')
      .populate('agent', '-password');

    return res.status(201).json({ message: 'Visit scheduled successfully', data: populatedVisit });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to schedule visit' });
  }
};

export const getAllVisits = async (_req, res) => {
  try {
    const filter = _req.user?.role === 'agent' ? { agent: _req.user._id } : {};

    const visits = await Visit.find(filter)
      .populate('lead')
      .populate('agent', '-password')
      .sort({ visit_date: -1 });

    return res.status(200).json({ data: visits });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch visits' });
  }
};

export const updateVisit = async (req, res) => {
  try {
    const { id } = req.params;
    const { visit_status, visit_date, property_name } = req.body;

    const updateData = {};
    if (visit_status !== undefined) updateData.visit_status = visit_status;
    if (visit_date !== undefined) updateData.visit_date = visit_date;
    if (property_name !== undefined) updateData.property_name = property_name;

    const existingVisit = await Visit.findById(id).populate('lead').populate('agent', '-password');
    if (!existingVisit) {
      return res.status(404).json({ message: 'Visit not found' });
    }

    const isAdmin = req.user?.role === 'admin';
    const isOwnVisit = String(existingVisit.agent?._id || '') === String(req.user?._id || '');
    if (!isAdmin && !isOwnVisit) {
      return res.status(403).json({ message: 'You do not have access to this visit' });
    }

    const visit = await Visit.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })
      .populate('lead')
      .populate('agent', '-password');

    if (visit_status) {
      let leadStatusUpdate = null;
      if (visit_status === 'Completed') {
        leadStatusUpdate = 'Visit Completed';
      } else if (visit_status === 'Booked') {
        leadStatusUpdate = 'Booked';
      }

      await Promise.all([
        leadStatusUpdate ? Lead.findByIdAndUpdate(visit.lead._id, { status: leadStatusUpdate }) : Promise.resolve(),
        createActivity({
          leadId: visit.lead._id,
          agentId: visit.agent._id,
          action: `Visit ${visit_status}`,
          metadata: { visitId: visit._id },
        }),
      ]);
    }

    return res.status(200).json({ message: 'Visit updated successfully', data: visit });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update visit' });
  }
};

export const getVisitsForLead = async (req, res) => {
  try {
    const { id } = req.params;

    const lead = await Lead.findById(id).select('assignedTo');
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    if (!canAccessLead(lead, req.user)) {
      return res.status(403).json({ message: 'You do not have access to this lead' });
    }

    const visits = await Visit.find({ lead: id })
      .populate('lead')
      .populate('agent', '-password')
      .sort({ visit_date: -1 });

    return res.status(200).json({ data: visits });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch visits for lead' });
  }
};

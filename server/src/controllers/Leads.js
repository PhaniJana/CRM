import { Lead } from '../models/LeadesModel.js';
import { Agent } from '../models/AgentsModel.js';
import { Visit } from '../models/VisitsModel.js';
import { Activity } from '../models/Activities.js';

const createActivity = async ({ leadId, agentId = null, action, metadata = {} }) => {
  await Activity.create({
    lead: leadId,
    agent: agentId,
    action,
    metadata,
  });
};

const getAccessibleLead = async (leadId, user) => {
  const lead = await Lead.findById(leadId).populate('assignedTo', '-password');
  if (!lead) {
    return null;
  }

  if (user?.role === 'admin') {
    return lead;
  }

  if (String(lead.assignedTo?._id || '') !== String(user?._id || '')) {
    return false;
  }

  return lead;
};

const assignAgentRoundRobin = async () => {
  const agent = await Agent.findOne({ active: true, role: 'agent' })
    .sort({ lastAssignedAt: 1, createdAt: 1 })
    .select('_id');

  if (!agent) {
    return null;
  }

  await Agent.findByIdAndUpdate(agent._id, { lastAssignedAt: new Date() });
  return agent._id;
};

export const createLead = async (req, res) => {
  try {
    const { name, email, phone, source } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ message: 'name, email and phone are required' });
    }

    const assignedAgentId = await assignAgentRoundRobin();

    const lead = await Lead.create({
      name,
      email,
      phone,
      source,
      status: 'New Lead',
      assignedTo: assignedAgentId,
    });

    await createActivity({
      leadId: lead._id,
      agentId: assignedAgentId,
      action: 'Lead Created',
      metadata: { source: lead.source },
    });

    const populatedLead = await Lead.findById(lead._id).populate('assignedTo', '-password');

    return res.status(201).json({
      message: 'Lead created successfully',
      data: populatedLead,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create lead' });
  }
};

export const getAllLeads = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.status) {
      filter.status = req.query.status;
    }
    if (req.user?.role === 'agent') {
      filter.assignedTo = req.user._id;
    }

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .populate('assignedTo', '-password')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Lead.countDocuments(filter),
    ]);

    return res.status(200).json({
      data: leads,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch leads' });
  }
};

export const getLeadById = async (req, res) => {
  try {
    const { id } = req.params;

    const lead = await getAccessibleLead(id, req.user);
    if (lead === false) {
      return res.status(403).json({ message: 'You do not have access to this lead' });
    }
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const [visitHistory, activityTimeline] = await Promise.all([
      Visit.find({ lead: id }).populate('agent', '-password').sort({ visit_date: -1 }),
      Activity.find({ lead: id }).populate('agent', '-password').sort({ createdAt: -1 }),
    ]);

    return res.status(200).json({
      lead,
      assignedAgent: lead.assignedTo,
      visitHistory,
      activityTimeline,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch lead' });
  }
};

export const updateLeadStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'status is required' });
    }

    const existingLead = await getAccessibleLead(id, req.user);
    if (existingLead === false) {
      return res.status(403).json({ message: 'You do not have access to this lead' });
    }
    if (!existingLead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const lead = await Lead.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate('assignedTo', '-password');

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    await createActivity({
      leadId: id,
      agentId: req.user?._id || lead.assignedTo?._id || null,
      action: status,
    });

    return res.status(200).json({ message: 'Lead status updated', data: lead });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update lead status' });
  }
};

export const assignLeadToAgent = async (req, res) => {
  try {
    const { id } = req.params;
    const { agentId } = req.body;

    if (!agentId) {
      return res.status(400).json({ message: 'agentId is required' });
    }

    const agent = await Agent.findOne({ _id: agentId, active: true, role: 'agent' });
    if (!agent) {
      return res.status(404).json({ message: 'Active agent not found' });
    }

    const lead = await Lead.findByIdAndUpdate(
      id,
      { assignedTo: agentId },
      { new: true }
    ).populate('assignedTo', '-password');

    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    await Agent.findByIdAndUpdate(agentId, { lastAssignedAt: new Date() });

    await createActivity({
      leadId: id,
      agentId,
      action: 'Agent Assigned',
      metadata: { assignedBy: req.user?._id || null },
    });

    return res.status(200).json({ message: 'Lead assigned successfully', data: lead });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to assign lead' });
  }
};

export const deleteLead = async (req, res) => {
  try {
    const { id } = req.params;

    const lead = await Lead.findByIdAndDelete(id);
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    await Promise.all([
      Visit.deleteMany({ lead: id }),
      Activity.deleteMany({ lead: id }),
    ]);

    return res.status(200).json({ message: 'Lead deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete lead' });
  }
};

export const addLeadNote = async (req, res) => {
  try {
    const { id } = req.params;
    const { note } = req.body;

    if (!note?.trim()) {
      return res.status(400).json({ message: 'note is required' });
    }

    const lead = await getAccessibleLead(id, req.user);
    if (lead === false) {
      return res.status(403).json({ message: 'You do not have access to this lead' });
    }
    if (!lead) {
      return res.status(404).json({ message: 'Lead not found' });
    }

    const nextNotes = lead.notes ? `${lead.notes}\n${note.trim()}` : note.trim();
    const updatedLead = await Lead.findByIdAndUpdate(
      id,
      { notes: nextNotes },
      { new: true, runValidators: true }
    ).populate('assignedTo', '-password');

    await createActivity({
      leadId: id,
      agentId: req.user?._id || null,
      action: 'Note Added',
      metadata: { note: note.trim() },
    });

    return res.status(200).json({ message: 'Note added successfully', data: updatedLead });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to add note' });
  }
};

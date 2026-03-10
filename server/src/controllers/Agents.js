import bcrypt from 'bcrypt';
import { Agent } from '../models/AgentsModel.js';
import { Lead } from '../models/LeadesModel.js';

const sanitizeAgent = (agentDoc) => {
  const agent = agentDoc.toObject();
  delete agent.password;
  return agent;
};

export const createAgent = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }

    const existing = await Agent.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: 'Agent already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const agent = await Agent.create({
      name,
      email,
      password: hashedPassword,
      role: 'agent',
    });

    return res.status(201).json({ message: 'Agent created successfully', data: sanitizeAgent(agent) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create agent' });
  }
};

export const getAllAgents = async (_req, res) => {
  try {
    const agents = await Agent.find({ active: true, role: 'agent' })
      .select('-password')
      .sort({ createdAt: -1 });
    return res.status(200).json({ data: agents });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch agents' });
  }
};

export const getAgentLeads = async (req, res) => {
  try {
    const { id } = req.params;

    const agent = await Agent.findById(id).select('-password');
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    const leads = await Lead.find({ assignedTo: id })
      .populate('assignedTo', '-password')
      .sort({ createdAt: -1 });
    return res.status(200).json({ agent, leads });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch agent leads' });
  }
};

export const updateAgent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, active, role } = req.body;

    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (email !== undefined) updateData.email = email;
    if (active !== undefined) updateData.active = active;
    if (role !== undefined) updateData.role = role;
    if (password) {
      updateData.password = await bcrypt.hash(password, 10);
    }

    const agent = await Agent.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    return res.status(200).json({ message: 'Agent updated successfully', data: sanitizeAgent(agent) });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to update agent' });
  }
};

export const deleteAgent = async (req, res) => {
  try {
    const { id } = req.params;

    const agent = await Agent.findByIdAndUpdate(id, { active: false }, { new: true });
    if (!agent) {
      return res.status(404).json({ message: 'Agent not found' });
    }

    return res.status(200).json({ message: 'Agent deactivated successfully' });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to delete agent' });
  }
};

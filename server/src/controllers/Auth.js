import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { Agent } from '../models/AgentsModel.js';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

const generateToken = (agent) =>
  jwt.sign(
    {
      _id: agent._id,
      email: agent.email,
      role: agent.role,
      name: agent.name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const agent = await Agent.findOne({ email, active: true });
    if (!agent) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isPasswordValid = await bcrypt.compare(password, agent.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    return res.status(200).json({
      message: 'Login successful',
      token: generateToken(agent),
      user: {
        _id: agent._id,
        name: agent.name,
        email: agent.email,
        role: agent.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Login failed' });
  }
};

export const bootstrapAdmin = async (req, res) => {
  try {
    const { name, email, password, setupKey } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'name, email and password are required' });
    }

    const existingAdmins = await Agent.countDocuments({ role: 'admin' });
    if (existingAdmins > 0) {
      if (!process.env.ADMIN_SETUP_KEY || setupKey !== process.env.ADMIN_SETUP_KEY) {
        return res.status(403).json({ message: 'Invalid setup key' });
      }
    }

    const existingUser = await Agent.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: 'Account already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const admin = await Agent.create({
      name,
      email,
      password: hashedPassword,
      role: 'admin',
    });

    return res.status(201).json({
      message: 'Admin created successfully',
      token: generateToken(admin),
      user: {
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to create admin' });
  }
};

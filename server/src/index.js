import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';
import leadsRouter from './routes/Leads.js';
import agentsRouter from './routes/Agents.js';
import visitsRouter from './routes/Visits.js';
import dashboardRouter from './routes/Dashboard.js';
import authRouter from './routes/Auth.js';
import activitiesRouter from './routes/Activities.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(cors());
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URL, {
      dbName: 'crm',
    });
    console.log('MongoDB connected');
  } catch (err) {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  }
};

app.get('/api/health', (_req, res) => {
  res.status(200).json({ message: 'CRM API is running' });
});

app.use('/api/auth', authRouter);
app.use('/api/leads', leadsRouter);
app.use('/api/agents', agentsRouter);
app.use('/api/visits', visitsRouter);
app.use('/api/activities', activitiesRouter);
app.use('/api/dashboard', dashboardRouter);

connectDB().then(() => {
  app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
  });
});
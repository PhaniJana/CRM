import { Lead } from '../models/LeadesModel.js';
import { Visit } from '../models/VisitsModel.js';
import { Agent } from '../models/AgentsModel.js';

export const getDashboardStats = async (_req, res) => {
  try {
    const [totalLeads, groupedStatuses, visitsScheduled, bookings, agents] = await Promise.all([
      Lead.countDocuments({}),
      Lead.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      Visit.countDocuments({ visit_status: 'Scheduled' }),
      Lead.countDocuments({ status: 'Booked' }),
      Agent.find({ active: true, role: 'agent' }).select('_id name').lean(),
    ]);

    const statusCountMap = groupedStatuses.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const agentPerformanceRaw = await Lead.aggregate([
      {
        $match: {
          assignedTo: { $ne: null },
          status: 'Booked',
        },
      },
      {
        $group: {
          _id: '$assignedTo',
          bookings: { $sum: 1 },
        },
      },
    ]);

    const agentPerformanceMap = new Map(
      agentPerformanceRaw.map((item) => [String(item._id), item.bookings])
    );
    const agentPerformance = agents.map((agent) => ({
      _id: agent._id,
      name: agent.name,
      bookings: agentPerformanceMap.get(String(agent._id)) || 0,
    }));

    return res.status(200).json({
      totalLeads,
      newLeads: statusCountMap['New Lead'] || 0,
      contacted: statusCountMap['Contacted'] || 0,
      visitsScheduled,
      bookings,
      leadsByStage: statusCountMap,
      agentPerformance,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch dashboard stats' });
  }
};

export const getPipelineStats = async (_req, res) => {
  try {
    const pipeline = await Lead.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const response = pipeline.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    return res.status(200).json(response);
  } catch (error) {
    return res.status(500).json({ message: error.message || 'Failed to fetch pipeline data' });
  }
};

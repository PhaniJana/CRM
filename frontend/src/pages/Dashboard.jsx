import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { PIPELINE_STATUSES } from '../constants/pipeline';

const StatCard = ({ title, value, colorClass }) => (
  <div className="rounded-xl bg-white p-4 shadow">
    <p className="text-sm text-slate-500">{title}</p>
    <p className={`mt-1 text-2xl font-bold ${colorClass}`}>{value}</p>
  </div>
);

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalLeads: 0,
    newLeads: 0,
    contacted: 0,
    visitsScheduled: 0,
    bookings: 0,
    leadsByStage: {},
    agentPerformance: [],
  });
  const [pipeline, setPipeline] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const [statsRes, pipelineRes] = await Promise.all([
          api.get('/dashboard'),
          api.get('/dashboard/pipeline'),
        ]);
        setStats(statsRes.data || {});
        setPipeline(pipelineRes.data || {});
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const chartRows = useMemo(() => {
    const maxValue = Math.max(...PIPELINE_STATUSES.map((status) => Number(pipeline[status] || 0)), 1);
    return PIPELINE_STATUSES.map((status) => {
      const value = Number(pipeline[status] || 0);
      const width = `${Math.max((value / maxValue) * 100, value > 0 ? 8 : 0)}%`;
      return { status, value, width };
    });
  }, [pipeline]);

  if (loading) {
    return <p className="text-sm text-slate-600">Loading dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      {error && <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Leads" value={stats.totalLeads || 0} colorClass="text-blue-700" />
        <StatCard title="New Leads" value={stats.newLeads || 0} colorClass="text-green-700" />
        <StatCard
          title="Visits Scheduled"
          value={stats.visitsScheduled || 0}
          colorClass="text-yellow-700"
        />
        <StatCard title="Bookings" value={stats.bookings || 0} colorClass="text-red-700" />
      </div>

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-4 text-base font-semibold">Pipeline Distribution</h3>
        <div className="space-y-3">
          {chartRows.map((item) => (
            <div key={item.status}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-slate-600">{item.status}</span>
                <span className="font-semibold text-slate-700">{item.value}</span>
              </div>
              <div className="h-2 rounded bg-slate-200">
                <div className="h-2 rounded bg-blue-600" style={{ width: item.width }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-4 text-base font-semibold">Agent Performance</h3>
        <div className="space-y-3">
          {(stats.agentPerformance || []).length === 0 ? (
            <p className="text-sm text-slate-500">No active agents available.</p>
          ) : (
            stats.agentPerformance.map((agent) => (
              <div key={agent._id} className="flex items-center justify-between rounded border border-slate-200 p-3">
                <span className="text-sm font-medium text-slate-700">{agent.name}</span>
                <span className="text-sm font-semibold text-blue-700">{agent.bookings} bookings</span>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

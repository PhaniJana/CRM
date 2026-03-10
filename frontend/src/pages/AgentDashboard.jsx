import { useEffect, useMemo, useState } from 'react';
import api from '../services/api';
import { PIPELINE_STATUSES } from '../constants/pipeline';
import { getStoredUser } from '../utils/auth';

const AgentDashboard = () => {
  const user = getStoredUser();
  const [leads, setLeads] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      if (!user?._id) return;
      try {
        setLoading(true);
        const [leadsRes, visitsRes] = await Promise.all([
          api.get(`/agents/${user._id}/leads`),
          api.get('/visits'),
        ]);

        const myLeads = leadsRes.data?.leads || [];
        const myVisits = (visitsRes.data?.data || []).filter((visit) => visit.agent?._id === user._id);

        setLeads(myLeads);
        setVisits(myVisits);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load agent dashboard');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user?._id]);

  const stats = useMemo(() => {
    const now = Date.now();
    const today = new Date();
    const todayKey = today.toDateString();

    const followUps = leads.filter((lead) => {
      const updatedMs = new Date(lead.updatedAt).getTime();
      return Number.isFinite(updatedMs) && now - updatedMs > 24 * 60 * 60 * 1000;
    }).length;

    const visitsToday = visits.filter(
      (visit) => new Date(visit.visit_date).toDateString() === todayKey
    ).length;

    const bookings = leads.filter((lead) => lead.status === 'Booked').length;

    return {
      totalAssigned: leads.length,
      followUps,
      visitsToday,
      bookings,
    };
  }, [leads, visits]);

  const pipelineRows = useMemo(() => {
    const map = Object.fromEntries(PIPELINE_STATUSES.map((status) => [status, 0]));
    leads.forEach((lead) => {
      if (map[lead.status] !== undefined) map[lead.status] += 1;
    });

    const maxValue = Math.max(...Object.values(map), 1);
    return PIPELINE_STATUSES.map((status) => {
      const value = map[status];
      return {
        status,
        value,
        width: `${Math.max((value / maxValue) * 100, value > 0 ? 8 : 0)}%`,
      };
    });
  }, [leads]);

  const followUpList = useMemo(() => {
    const now = Date.now();
    return leads
      .filter((lead) => {
        const updatedMs = new Date(lead.updatedAt).getTime();
        return Number.isFinite(updatedMs) && now - updatedMs > 24 * 60 * 60 * 1000;
      })
      .slice(0, 5);
  }, [leads]);

  if (loading) {
    return <p className="text-sm text-slate-600">Loading agent dashboard...</p>;
  }

  return (
    <div className="space-y-6">
      {error && <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">My Leads</p>
          <p className="mt-1 text-2xl font-bold text-blue-700">{stats.totalAssigned}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Follow Ups Required</p>
          <p className="mt-1 text-2xl font-bold text-yellow-700">{stats.followUps}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">Visits Today</p>
          <p className="mt-1 text-2xl font-bold text-green-700">{stats.visitsToday}</p>
        </div>
        <div className="rounded-xl bg-white p-4 shadow">
          <p className="text-sm text-slate-500">My Bookings</p>
          <p className="mt-1 text-2xl font-bold text-red-700">{stats.bookings}</p>
        </div>
      </div>

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-4 text-base font-semibold">My Pipeline</h3>
        <div className="space-y-3">
          {pipelineRows.map((row) => (
            <div key={row.status}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="text-slate-600">{row.status}</span>
                <span className="font-semibold text-slate-700">{row.value}</span>
              </div>
              <div className="h-2 rounded bg-slate-200">
                <div className="h-2 rounded bg-blue-600" style={{ width: row.width }} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-3 text-base font-semibold">Pending Follow-ups</h3>
        <div className="space-y-2">
          {followUpList.length === 0 ? (
            <p className="text-sm text-slate-500">No pending follow-ups.</p>
          ) : (
            followUpList.map((lead) => (
              <div key={lead._id} className="rounded border border-yellow-200 bg-yellow-50 p-3">
                <p className="text-sm font-semibold text-slate-800">{lead.name}</p>
                <p className="text-xs text-slate-600">{lead.phone}</p>
                <p className="text-xs text-yellow-700">Follow up required</p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default AgentDashboard;

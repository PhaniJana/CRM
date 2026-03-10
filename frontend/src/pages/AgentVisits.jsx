import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { getStoredUser } from '../utils/auth';

const AgentVisits = () => {
  const user = getStoredUser();
  const [visits, setVisits] = useState([]);
  const [myLeads, setMyLeads] = useState([]);
  const [form, setForm] = useState({
    lead: '',
    property_name: '',
    visit_date: '',
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    if (!user?._id) return;
    const [visitsRes, leadsRes] = await Promise.all([
      api.get('/visits'),
      api.get(`/agents/${user._id}/leads`),
    ]);

    const filteredVisits = (visitsRes.data?.data || []).filter((visit) => visit.agent?._id === user._id);
    setVisits(filteredVisits);
    setMyLeads(leadsRes.data?.leads || []);
  }, [user?._id]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        await fetchData();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load my visits');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [fetchData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/visits', {
        ...form,
        agent: user._id,
      });
      setMessage('Visit scheduled successfully');
      setForm({ lead: '', property_name: '', visit_date: '' });
      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule visit');
    }
  };

  return (
    <div className="space-y-4">
      {message && <p className="rounded bg-green-100 px-3 py-2 text-sm text-green-700">{message}</p>}
      {error && <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-3 text-base font-semibold">My Visits</h3>
        {loading ? (
          <p className="text-sm text-slate-600">Loading visits...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="px-3 py-2">Lead Name</th>
                  <th className="px-3 py-2">Property</th>
                  <th className="px-3 py-2">Visit Date</th>
                  <th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {visits.map((visit) => (
                  <tr key={visit._id} className="border-b border-slate-100">
                    <td className="px-3 py-2">{visit.lead?.name || '-'}</td>
                    <td className="px-3 py-2">{visit.property_name}</td>
                    <td className="px-3 py-2">
                      {new Date(visit.visit_date).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-3 py-2">{visit.visit_status}</td>
                  </tr>
                ))}
                {visits.length === 0 && (
                  <tr>
                    <td className="px-3 py-4 text-slate-500" colSpan={4}>
                      No visits scheduled.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-3 text-base font-semibold">Schedule Visit</h3>
        <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
          <select
            required
            value={form.lead}
            onChange={(e) => setForm((prev) => ({ ...prev, lead: e.target.value }))}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Select My Lead</option>
            {myLeads.map((lead) => (
              <option key={lead._id} value={lead._id}>
                {lead.name}
              </option>
            ))}
          </select>

          <input
            required
            type="text"
            placeholder="Property Name"
            value={form.property_name}
            onChange={(e) => setForm((prev) => ({ ...prev, property_name: e.target.value }))}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          />

          <input
            required
            type="datetime-local"
            value={form.visit_date}
            onChange={(e) => setForm((prev) => ({ ...prev, visit_date: e.target.value }))}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          />

          <div className="md:col-span-2">
            <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white">
              Schedule Visit
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default AgentVisits;

import { useEffect, useState } from 'react';
import api from '../services/api';

const Agents = () => {
  const [agents, setAgents] = useState([]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchAgents = async () => {
    const res = await api.get('/agents');
    setAgents(res.data?.data || []);
  };

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        await fetchAgents();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load agents');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setMessage('');
      await api.post('/agents', form);
      setMessage('Agent added successfully');
      setForm({ name: '', email: '', password: '' });
      await fetchAgents();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to add agent. This endpoint requires admin authentication.'
      );
    }
  };

  const handleDeactivate = async (agentId) => {
    try {
      setError('');
      setMessage('');
      await api.delete(`/agents/${agentId}`);
      setMessage('Agent deactivated successfully');
      await fetchAgents();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to deactivate agent');
    }
  };

  return (
    <div className="space-y-4">
      {message && <p className="rounded bg-green-100 px-3 py-2 text-sm text-green-700">{message}</p>}
      {error && <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-3 text-base font-semibold">Agents</h3>
        {loading ? (
          <p className="text-sm text-slate-600">Loading agents...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600">
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2">Active</th>
                  <th className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {agents.map((agent) => (
                  <tr key={agent._id} className="border-b border-slate-100">
                    <td className="px-3 py-2">{agent.name}</td>
                    <td className="px-3 py-2">{agent.email}</td>
                    <td className="px-3 py-2">
                      <span
                        className={`rounded px-2 py-1 text-xs font-semibold ${
                          agent.active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {agent.active ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <button
                        onClick={() => handleDeactivate(agent._id)}
                        className="rounded bg-red-50 px-2 py-1 text-xs font-medium text-red-700"
                      >
                        Deactivate
                      </button>
                    </td>
                  </tr>
                ))}
                {agents.length === 0 && (
                  <tr>
                    <td className="px-3 py-4 text-slate-500" colSpan={4}>
                      No active agents.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-3 text-base font-semibold">Add Agent</h3>
        <form className="grid gap-3 md:grid-cols-2" onSubmit={handleSubmit}>
          <input
            required
            type="text"
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
            className="rounded border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="md:col-span-2">
            <button type="submit" className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white">
              Add Agent
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default Agents;

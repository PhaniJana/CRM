import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { PIPELINE_STATUSES } from '../constants/pipeline';
import { getStoredUser } from '../utils/auth';

const LeadDetails = ({ isAgentView = false }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = getStoredUser();
  const [lead, setLead] = useState(null);
  const [activities, setActivities] = useState([]);
  const [agents, setAgents] = useState([]);
  const [status, setStatus] = useState('');
  const [agentId, setAgentId] = useState('');
  const [visitForm, setVisitForm] = useState({
    property_name: '',
    visit_date: '',
    agent: '',
  });
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchLead = useCallback(async () => {
    const requests = [api.get(`/leads/${id}`), api.get(`/leads/${id}/activities`)];
    if (!isAgentView) {
      requests.push(api.get('/agents'));
    }

    const [leadRes, activityRes, agentRes] = await Promise.all(requests);

    const leadData = leadRes.data?.lead;
    setLead(leadData);
    setStatus(leadData?.status || '');
    setAgentId(leadData?.assignedTo?._id || '');
    setVisitForm((prev) => ({
      ...prev,
      agent: isAgentView ? user?._id || '' : leadData?.assignedTo?._id || '',
    }));
    setActivities(activityRes.data?.data || []);
    setAgents(agentRes?.data?.data || []);
  }, [id, isAgentView, user?._id]);

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        await fetchLead();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load lead details');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [fetchLead]);

  const handleStatusUpdate = async () => {
    try {
      setError('');
      setMessage('');
      await api.put(`/leads/${id}/status`, { status });
      setMessage('Status updated');
      await fetchLead();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update status');
    }
  };

  const handleAssignAgent = async () => {
    try {
      setError('');
      setMessage('');
      await api.put(`/leads/${id}/assign`, { agentId });
      setMessage('Agent assigned');
      await fetchLead();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Failed to assign agent. This endpoint may require admin authentication.'
      );
    }
  };

  const handleScheduleVisit = async () => {
    try {
      setError('');
      setMessage('');
      await api.post('/visits', {
        lead: id,
        property_name: visitForm.property_name,
        visit_date: visitForm.visit_date,
        agent: isAgentView ? user?._id : visitForm.agent || agentId,
      });
      setMessage('Visit scheduled');
      setVisitForm((prev) => ({ ...prev, property_name: '', visit_date: '' }));
      await fetchLead();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to schedule visit');
    }
  };

  const handleAddNote = async () => {
    try {
      setError('');
      setMessage('');
      await api.post(`/leads/${id}/notes`, { note });
      setNote('');
      setMessage('Note added');
      await fetchLead();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add note');
    }
  };

  const handleDeleteLead = async () => {
    try {
      setError('');
      setMessage('');
      await api.delete(`/leads/${id}`);
      navigate('/admin/leads', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete lead');
    }
  };

  if (loading) {
    return <p className="text-sm text-slate-600">Loading lead details...</p>;
  }

  if (!lead) {
    return <p className="text-sm text-red-700">Lead not found.</p>;
  }

  return (
    <div className="space-y-4">
      {message && <p className="rounded bg-green-100 px-3 py-2 text-sm text-green-700">{message}</p>}
      {error && <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-3 text-base font-semibold">Lead Details</h3>
        <div className="grid gap-3 text-sm sm:grid-cols-2">
          <p>
            <span className="font-semibold">Name:</span> {lead.name}
          </p>
          <p>
            <span className="font-semibold">Phone:</span> {lead.phone}
          </p>
          <p>
            <span className="font-semibold">Email:</span> {lead.email}
          </p>
          <p>
            <span className="font-semibold">Source:</span> {lead.source}
          </p>
          <p>
            <span className="font-semibold">Assigned Agent:</span> {lead.assignedTo?.name || 'Unassigned'}
          </p>
          <p>
            <span className="font-semibold">Status:</span> {lead.status}
          </p>
          <p className="sm:col-span-2">
            <span className="font-semibold">Notes:</span> {lead.notes || 'No notes'}
          </p>
        </div>
      </section>

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-3 text-base font-semibold">Actions</h3>
        <div className="grid gap-3 lg:grid-cols-2">
          <div className="space-y-2 rounded border border-slate-200 p-3">
            <p className="text-sm font-semibold">Update Status</p>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            >
              {PIPELINE_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button
              onClick={handleStatusUpdate}
              className="rounded bg-blue-600 px-3 py-2 text-sm font-medium text-white"
            >
              Update Status
            </button>
          </div>

          {!isAgentView && (
            <div className="space-y-2 rounded border border-slate-200 p-3">
              <p className="text-sm font-semibold">Assign Agent</p>
              <select
                value={agentId}
                onChange={(e) => setAgentId(e.target.value)}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select Agent</option>
                {agents.map((agent) => (
                  <option key={agent._id} value={agent._id}>
                    {agent.name}
                  </option>
                ))}
              </select>
              <button
                onClick={handleAssignAgent}
                className="rounded bg-green-600 px-3 py-2 text-sm font-medium text-white"
              >
                Assign Agent
              </button>
            </div>
          )}

          <div className="space-y-2 rounded border border-slate-200 p-3">
            <p className="text-sm font-semibold">Schedule Visit</p>
            <input
              type="text"
              placeholder="Property Name"
              value={visitForm.property_name}
              onChange={(e) => setVisitForm((prev) => ({ ...prev, property_name: e.target.value }))}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="datetime-local"
              value={visitForm.visit_date}
              onChange={(e) => setVisitForm((prev) => ({ ...prev, visit_date: e.target.value }))}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            />
            {!isAgentView && (
              <select
                value={visitForm.agent}
                onChange={(e) => setVisitForm((prev) => ({ ...prev, agent: e.target.value }))}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select Agent</option>
                {agents.map((agent) => (
                  <option key={agent._id} value={agent._id}>
                    {agent.name}
                  </option>
                ))}
              </select>
            )}
            <button
              onClick={handleScheduleVisit}
              className="rounded bg-yellow-500 px-3 py-2 text-sm font-medium text-white"
            >
              Schedule Visit
            </button>
          </div>

          <div className="space-y-2 rounded border border-slate-200 p-3">
            <p className="text-sm font-semibold">Add Note</p>
            <textarea
              rows={4}
              placeholder="Add a lead note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              onClick={handleAddNote}
              className="rounded bg-slate-800 px-3 py-2 text-sm font-medium text-white"
            >
              Add Note
            </button>
          </div>
        </div>
        {!isAgentView && (
          <div className="mt-4 border-t border-slate-200 pt-4">
            <button
              onClick={handleDeleteLead}
              className="rounded bg-red-600 px-3 py-2 text-sm font-medium text-white"
            >
              Delete Lead
            </button>
          </div>
        )}
      </section>

      <section className="rounded-xl bg-white p-4 shadow">
        <h3 className="mb-3 text-base font-semibold">Activity Timeline</h3>
        <div className="space-y-3">
          {activities.length === 0 ? (
            <p className="text-sm text-slate-500">No activities yet.</p>
          ) : (
            activities.map((activity) => (
              <div key={activity._id} className="rounded border border-slate-200 p-3">
                <p className="text-sm font-medium text-slate-800">{activity.action}</p>
                <p className="text-xs text-slate-500">
                  {new Date(activity.createdAt).toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-slate-500">By: {activity.agent?.name || 'System'}</p>
                {activity.metadata?.note && (
                  <p className="mt-2 text-sm text-slate-600">{activity.metadata.note}</p>
                )}
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

export default LeadDetails;

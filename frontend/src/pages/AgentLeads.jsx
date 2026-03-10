import { useEffect, useMemo, useState } from 'react';
import PipelineColumn from '../components/PipelineColumn';
import { PIPELINE_STATUSES } from '../constants/pipeline';
import api from '../services/api';
import { getStoredUser } from '../utils/auth';

const AgentLeads = () => {
  const user = getStoredUser();
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeads = async () => {
      if (!user?._id) return;
      try {
        setLoading(true);
        const res = await api.get(`/agents/${user._id}/leads`);
        const now = Date.now();
        const normalized = (res.data?.leads || []).map((lead) => {
          const updatedAtMs = new Date(lead.updatedAt).getTime();
          const followUpRequired =
            Number.isFinite(updatedAtMs) && now - updatedAtMs > 24 * 60 * 60 * 1000;
          return { ...lead, followUpRequired };
        });
        setLeads(normalized);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load my leads');
      } finally {
        setLoading(false);
      }
    };

    fetchLeads();
  }, [user?._id]);

  const groupedLeads = useMemo(() => {
    const groups = Object.fromEntries(PIPELINE_STATUSES.map((status) => [status, []]));
    leads.forEach((lead) => {
      if (groups[lead.status]) {
        groups[lead.status].push(lead);
      }
    });
    return groups;
  }, [leads]);

  if (loading) {
    return <p className="text-sm text-slate-600">Loading my leads...</p>;
  }

  return (
    <div className="space-y-4">
      {error && <p className="rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}
      <div className="overflow-x-auto">
        <div className="grid min-w-[1100px] grid-cols-8 gap-3">
          {PIPELINE_STATUSES.map((status) => (
            <PipelineColumn
              key={status}
              title={status}
              leads={groupedLeads[status] || []}
              detailBasePath="/agent/leads"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default AgentLeads;

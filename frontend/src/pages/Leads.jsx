import { useEffect, useMemo, useState } from 'react';
import PipelineColumn from '../components/PipelineColumn';
import api from '../services/api';
import { PIPELINE_STATUSES } from '../constants/pipeline';

const Leads = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLeads = async () => {
      try {
        setLoading(true);
        const res = await api.get('/leads', { params: { limit: 100 } });
        const now = Date.now();
        const normalized = (res.data?.data || []).map((lead) => {
          const updatedAtMs = new Date(lead.updatedAt).getTime();
          const followUpRequired =
            Number.isFinite(updatedAtMs) && now - updatedAtMs > 24 * 60 * 60 * 1000;

          return { ...lead, followUpRequired };
        });
        setLeads(normalized);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load leads');
      } finally {
        setLoading(false);
      }
    };

    fetchLeads();
  }, []);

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
    return <p className="text-sm text-slate-600">Loading leads...</p>;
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
              detailBasePath="/admin/leads"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Leads;

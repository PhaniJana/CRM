import { Link } from 'react-router-dom';

const LeadCard = ({ lead, detailBasePath = '/admin/leads' }) => {
  return (
    <Link
      to={`${detailBasePath}/${lead._id}`}
      className="block rounded-lg border border-slate-200 bg-white p-3 shadow-sm transition hover:border-blue-300 hover:shadow"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-semibold text-slate-800">{lead.name || '-'}</h4>
        {lead.followUpRequired && (
          <span className="rounded bg-yellow-100 px-2 py-0.5 text-[11px] font-semibold text-yellow-700">
            Follow up required
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-600">{lead.phone || '-'}</p>
      <div className="mt-2 space-y-1 text-xs text-slate-500">
        <p>Source: {lead.source || '-'}</p>
        <p>Assigned: {lead.assignedTo?.name || 'Unassigned'}</p>
      </div>
    </Link>
  );
};

export default LeadCard;

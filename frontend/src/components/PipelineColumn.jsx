import LeadCard from './LeadCard';

const PipelineColumn = ({ title, leads, detailBasePath }) => {
  return (
    <section className="min-h-40 rounded-xl border border-slate-200 bg-slate-50 p-3">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
        <span className="rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-700">
          {leads.length}
        </span>
      </div>
      <div className="space-y-2">
        {leads.length > 0 ? (
          leads.map((lead) => (
            <LeadCard key={lead._id} lead={lead} detailBasePath={detailBasePath} />
          ))
        ) : (
          <p className="text-xs text-slate-500">No leads</p>
        )}
      </div>
    </section>
  );
};

export default PipelineColumn;

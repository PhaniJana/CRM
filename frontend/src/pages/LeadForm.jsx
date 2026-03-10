import { useState } from 'react';
import api from '../services/api';

const sourceOptions = ['Website', 'Phone', 'Email', 'Referral', 'Social Media', 'Other'];

const LeadForm = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    source: 'Website',
  });
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    try {
      await api.post('/leads', form);
      setSuccess('Lead Submitted Successfully');
      setForm({
        name: '',
        email: '',
        phone: '',
        company: '',
        source: 'Website',
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit lead');
    }
  };

  return (
    <div className="mx-auto max-w-xl p-4 md:p-6">
      <div className="rounded-xl bg-white p-5 shadow">
        <h2 className="mb-1 text-xl font-semibold text-slate-800">Lead Capture Form</h2>
        <p className="mb-4 text-sm text-slate-500">Public page for website lead submissions.</p>

        {success && <p className="mb-3 rounded bg-green-100 px-3 py-2 text-sm text-green-700">{success}</p>}
        {error && <p className="mb-3 rounded bg-red-100 px-3 py-2 text-sm text-red-700">{error}</p>}

        <form className="space-y-3" onSubmit={handleSubmit}>
          <input
            required
            type="text"
            placeholder="Name"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />
          <input
            required
            type="email"
            placeholder="Email"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
          />
          <input
            required
            type="text"
            placeholder="Phone"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            value={form.phone}
            onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
          />
          <input
            type="text"
            placeholder="Company"
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            value={form.company}
            onChange={(e) => setForm((prev) => ({ ...prev, company: e.target.value }))}
          />
          <select
            className="w-full rounded border border-slate-300 px-3 py-2 text-sm"
            value={form.source}
            onChange={(e) => setForm((prev) => ({ ...prev, source: e.target.value }))}
          >
            {sourceOptions.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>

          <button type="submit" className="w-full rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white">
            Submit Lead
          </button>
        </form>
      </div>
    </div>
  );
};

export default LeadForm;

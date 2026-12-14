import { useState } from 'react';
import { CheckCircle2, HelpCircle, Search, Send } from 'lucide-react';
import { trackPortalQuerySupabase } from '../services/portalApi';

const RAISED_ROLE_LABELS = {
  student: 'Student',
  parent: 'Parent',
  teacher: 'Class Teacher',
  accounts: 'Accounts Office',
  admin: 'Admin / Principal',
};

const TARGET_ROLE_LABELS = {
  teacher: 'Class Teacher',
  accounts: 'Accounts Office',
  admin: 'Admin / Principal',
};

const CATEGORIES = [
  'Admissions',
  'Fees / BHIM UPI',
  'Attendance & Alerts',
  'Results / Marksheet',
  'Notices & PTM',
  'BHIM UPI Gateway',
  'IT / Portal Support',
  'General',
];

export default function QueriesTab({
  role,
  queries,
  onRaiseQuery,
  onUpdateQueryStatus,
}) {
  const isStaff = role === 'teacher' || role === 'accounts' || role === 'admin';
  const defaultRaisedBy = role === 'parent' ? 'parent' : role;

  const [form, setForm] = useState({
    raisedByRole: defaultRaisedBy,
    raisedByName: '',
    contactPhone: '',
    classOrDept: '',
    targetRole: 'admin',
    category: 'Fees / BHIM UPI',
    priority: 'Normal',
    subject: '',
    description: '',
  });
  const [createdTicket, setCreatedTicket] = useState(null);

  const [ticketSearch, setTicketSearch] = useState('QRY-2026-1001');
  const [trackedTicket, setTrackedTicket] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [roleFilter, setRoleFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [resolutionInputs, setResolutionInputs] = useState({});

  const handleSubmit = (e) => {
    e.preventDefault();
    const ticket = onRaiseQuery({
      raisedByRole: form.raisedByRole,
      raisedByName: form.raisedByName.trim(),
      contactPhone: form.contactPhone.trim(),
      classOrDept: form.classOrDept.trim() || 'General',
      targetRole: form.targetRole,
      category: form.category,
      priority: form.priority,
      subject: form.subject.trim(),
      description: form.description.trim(),
    });
    setCreatedTicket(ticket);
    setTicketSearch(ticket.ticketNo);
    setTrackedTicket(ticket);
    setForm({
      raisedByRole: defaultRaisedBy,
      raisedByName: '',
      contactPhone: '',
      classOrDept: '',
      targetRole: 'admin',
      category: 'Fees / BHIM UPI',
      priority: 'Normal',
      subject: '',
      description: '',
    });
  };

  const handleTrackTicket = async (code) => {
    const queryCode = (code ?? ticketSearch).trim().toUpperCase();
    const localMatch = queries.find((q) => q.ticketNo.toUpperCase() === queryCode);
    if (localMatch) {
      setTrackedTicket(localMatch);
      return;
    }
    const remoteMatch = await trackPortalQuerySupabase(queryCode);
    setTrackedTicket(remoteMatch || { notFound: queryCode });
  };

  const roleScopedQueries = isStaff
    ? queries
    : queries.filter((q) => q.raisedByRole === 'parent' || q.raisedByRole === 'student');

  const filteredQueries = roleScopedQueries.filter((q) => {
    const matchesStatus = statusFilter === 'All' || q.status === statusFilter;
    const matchesRole = roleFilter === 'all' || q.raisedByRole === roleFilter;
    const term = searchText.toLowerCase();
    const matchesText =
      q.ticketNo.toLowerCase().includes(term) ||
      q.subject.toLowerCase().includes(term) ||
      q.raisedByName.toLowerCase().includes(term) ||
      q.category.toLowerCase().includes(term);
    return matchesStatus && matchesRole && matchesText;
  });

  const badgeForStatus = (status) => {
    if (status === 'Resolved' || status === 'Closed') return 'bg-emerald-100 text-emerald-800';
    if (status === 'In Progress') return 'bg-blue-100 text-blue-800';
    return 'bg-amber-100 text-amber-800';
  };

  const badgeForPriority = (priority) => {
    if (priority === 'Urgent') return 'bg-rose-100 text-rose-800';
    if (priority === 'High') return 'bg-orange-100 text-orange-800';
    return 'bg-slate-100 text-slate-700';
  };

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Raise Query Form */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
              <HelpCircle className="w-3.5 h-3.5" /> Multi-Role Query Desk
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-2">
              Raise a Query / Support Ticket
            </h2>
            <p className="text-xs text-slate-500">
              Students, Parents, Teachers, Accounts, and Admin can submit queries directly to the
              database with instant WhatsApp ticket confirmation.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Raised By Role *
                </label>
                <select
                  value={form.raisedByRole}
                  onChange={(e) => setForm({ ...form, raisedByRole: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="student">Student</option>
                  <option value="parent">Parent</option>
                  <option value="teacher">Class Teacher</option>
                  <option value="accounts">Accounts Office</option>
                  <option value="admin">Admin / Principal</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Route Query To *
                </label>
                <select
                  value={form.targetRole}
                  onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                >
                  <option value="teacher">Class Teacher</option>
                  <option value="accounts">Accounts Office</option>
                  <option value="admin">Admin / Principal</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  value={form.raisedByName}
                  onChange={(e) => setForm({ ...form, raisedByName: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  WhatsApp Mobile *
                </label>
                <input
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  value={form.contactPhone}
                  onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                  placeholder="10-digit mobile"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Class / Dept
                </label>
                <input
                  type="text"
                  value={form.classOrDept}
                  onChange={(e) => setForm({ ...form, classOrDept: e.target.value })}
                  placeholder="e.g. Class 5-A"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Priority</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                >
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Query Subject *</label>
              <input
                type="text"
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Brief summary of your question or issue"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Detailed Description *
              </label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your query clearly..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition cursor-pointer"
            >
              <Send className="w-4 h-4" /> Submit Query
            </button>
          </form>

          {createdTicket && (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs space-y-1">
              <div className="flex items-center justify-between font-bold text-emerald-900">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Query Saved!
                </span>
                <span className="font-mono bg-emerald-700 text-white px-2 py-0.5 rounded">
                  {createdTicket.ticketNo}
                </span>
              </div>
              <p className="text-emerald-800">
                Routed to <strong>{TARGET_ROLE_LABELS[createdTicket.targetRole]}</strong>. WhatsApp
                ticket confirmation logged.
              </p>
            </div>
          )}
        </div>

        {/* Right: Ticket Tracker + Query Inbox */}
        <div className="lg:col-span-7 space-y-6">
          {/* Ticket Tracker */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">Track Query by Ticket No</h3>
              <div className="flex gap-1.5 text-xs">
                {['QRY-2026-1001', 'QRY-2026-1002'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setTicketSearch(sample);
                      handleTrackTicket(sample);
                    }}
                    className="font-mono text-blue-700 underline cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={ticketSearch}
                onChange={(e) => setTicketSearch(e.target.value)}
                placeholder="e.g. QRY-2026-1001"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleTrackTicket()}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" /> Track
              </button>
            </div>

            {trackedTicket && (
              trackedTicket.notFound ? (
                <p className="text-xs text-rose-600 font-medium">
                  No query found for ticket &ldquo;{trackedTicket.notFound}&rdquo;.
                </p>
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">
                      {trackedTicket.ticketNo} · {trackedTicket.subject}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-semibold ${badgeForStatus(
                        trackedTicket.status
                      )}`}
                    >
                      {trackedTicket.status}
                    </span>
                  </div>
                  <p className="text-slate-600">{trackedTicket.description}</p>
                  {trackedTicket.resolutionNote && (
                    <p className="text-emerald-800 bg-emerald-50 border border-emerald-200 p-2 rounded-lg">
                      <strong>Resolution ({trackedTicket.resolvedBy}):</strong>{' '}
                      {trackedTicket.resolutionNote}
                    </p>
                  )}
                </div>
              )
            )}
          </div>

          {/* Query Inbox & Resolution Desk */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {isStaff ? 'School Query Inbox & Resolution Desk' : 'Student & Parent Queries'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isStaff
                    ? 'View queries raised by Students, Parents, Teachers, Accounts & Admin and post resolutions.'
                    : 'View recent parent/student queries or track your ticket above.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search queries..."
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                />
                <select
                  value={roleFilter}
                  onChange={(e) => setRoleFilter(e.target.value)}
                  className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                >
                  <option value="all">All Raisers</option>
                  <option value="student">Student</option>
                  <option value="parent">Parent</option>
                  {isStaff && (
                    <>
                      <option value="teacher">Teacher</option>
                      <option value="accounts">Accounts</option>
                      <option value="admin">Admin</option>
                    </>
                  )}
                </select>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-2 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
                >
                  <option value="All">All Status</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Resolved">Resolved</option>
                </select>
              </div>
            </div>

            <div className="space-y-3">
              {filteredQueries.length === 0 ? (
                <p className="text-xs text-slate-500">No queries match your filters.</p>
              ) : (
                filteredQueries.map((q) => {
                  const canManage =
                    role === 'admin' || (isStaff && q.targetRole === role);
                  return (
                    <div
                      key={q.ticketNo}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono font-bold text-blue-800">{q.ticketNo}</span>
                          <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-800 font-semibold">
                            {RAISED_ROLE_LABELS[q.raisedByRole]}: {q.raisedByName}
                          </span>
                          <span className="text-slate-400">&rarr;</span>
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 font-semibold">
                            To: {TARGET_ROLE_LABELS[q.targetRole]}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${badgeForPriority(
                              q.priority
                            )}`}
                          >
                            {q.priority}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-semibold ${badgeForStatus(
                              q.status
                            )}`}
                          >
                            {q.status}
                          </span>
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-bold text-slate-900">{q.subject}</p>
                        <p className="text-slate-600 mt-0.5">{q.description}</p>
                        <p className="text-[11px] text-slate-400 mt-1">
                          {q.category} · {q.classOrDept} · {q.createdAt}
                        </p>
                      </div>

                      {q.resolutionNote && (
                        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                          <strong>Response ({q.resolvedBy || 'Staff'}):</strong>{' '}
                          {q.resolutionNote}
                        </div>
                      )}

                      {canManage && q.status !== 'Resolved' && (
                        <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={resolutionInputs[q.ticketNo] || ''}
                            onChange={(e) =>
                              setResolutionInputs((prev) => ({
                                ...prev,
                                [q.ticketNo]: e.target.value,
                              }))
                            }
                            placeholder="Write resolution reply for WhatsApp..."
                            className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white focus:outline-none"
                          />
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQueryStatus(
                                  q.ticketNo,
                                  'In Progress',
                                  resolutionInputs[q.ticketNo] || 'Reviewing your query.'
                                )
                              }
                              className="px-2.5 py-1.5 rounded-lg bg-blue-100 hover:bg-blue-200 text-blue-800 font-semibold cursor-pointer"
                            >
                              In Progress
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onUpdateQueryStatus(
                                  q.ticketNo,
                                  'Resolved',
                                  resolutionInputs[q.ticketNo] || 'Resolved by school desk.'
                                );
                                setResolutionInputs((prev) => ({ ...prev, [q.ticketNo]: '' }));
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                            >
                              Mark Resolved
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { SCHOOL_CLASSES } from '../data/initialData';

export default function NoticesTab({ role, notices, onPublishNotice }) {
  const isParent = role === 'parent';
  const canCompose = role === 'teacher' || role === 'admin';
  const isAdmin = role === 'admin';

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const [title, setTitle] = useState('');
  const [audience, setAudience] = useState(isAdmin ? 'All Parents' : 'Class 5-A');
  const [body, setBody] = useState('');
  const [secondApprover, setSecondApprover] = useState(true);

  const visibleByRole = isParent
    ? notices.filter((n) => n.audience !== 'Staff')
    : notices;

  const filteredNotices = visibleByRole.filter((n) => {
    const matchesFilter = filter === 'all' || n.audience === filter;
    const q = search.toLowerCase();
    const matchesSearch =
      n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  const handleEmergencyFill = () => {
    setTitle('Emergency School Closure Notice');
    setAudience('All Parents');
    setBody(
      'Notice: 09 Dec 2026 ko school band rahega. Heavy fog & district advisory. Classes 10 Dec 2026 se normal. — M S KARKEND BOYS'
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const effectiveAudience =
      !isAdmin && audience === 'All Parents' ? 'Class 5-A' : audience;
    const ok = onPublishNotice({
      title: title.trim(),
      audience: effectiveAudience,
      body: body.trim(),
      approvedByTwo: isAdmin ? secondApprover : false,
    });
    if (ok) {
      setTitle('');
      setAudience(isAdmin ? 'All Parents' : 'Class 5-A');
      setBody('');
      setSecondApprover(true);
    }
  };

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Public / Staff Notices Board */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                System 5 · One-Click Notices
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">
                School Notices &amp; Circulars
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notices..."
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
              >
                <option value="all">All</option>
                <option value="All Parents">All Parents</option>
                {SCHOOL_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
                {!isParent && <option value="Staff">Staff</option>}
              </select>
            </div>
          </div>

          <div className="space-y-3">
            {filteredNotices.length === 0 ? (
              <p className="text-xs text-slate-500">No notices match your filter.</p>
            ) : (
              filteredNotices.map((n) => (
                <div
                  key={n.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-semibold">
                      {n.audience}
                    </span>
                    <span className="text-slate-500">{n.date}</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{n.title}</h4>
                  <p className="text-xs text-slate-700">{n.body}</p>
                  {!isParent && (
                    <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                      <span>
                        Delivered: <strong className="text-slate-800">{n.delivered}</strong>
                      </span>
                      <span>
                        Read: <strong className="text-emerald-700">{n.read}</strong>
                      </span>
                      <span>
                        Failed (Call List): <strong className="text-rose-700">{n.failed}</strong>
                      </span>
                      {n.approvedByTwo && (
                        <span className="text-blue-700 font-semibold">✓ Dual-Approved</span>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Composer (Teacher/Admin) OR Info Card (Parent/Accounts) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          {canCompose ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900">
                  {isAdmin ? 'One-Click Notice Composer' : 'Class Notice Composer'}
                </h3>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={handleEmergencyFill}
                    className="text-xs px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-semibold hover:bg-rose-100 cursor-pointer"
                  >
                    Emergency Closure Template
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <label
                    className="block text-xs font-semibold text-slate-700 mb-1"
                    htmlFor="noticeTitle"
                  >
                    Notice Title *
                  </label>
                  <input
                    id="noticeTitle"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Winter Break / Weather Closure"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    className="block text-xs font-semibold text-slate-700 mb-1"
                    htmlFor="noticeAudience"
                  >
                    Audience (Nursery to Class 12) *
                  </label>
                  <select
                    id="noticeAudience"
                    value={isAdmin ? audience : audience === 'All Parents' ? 'Class 5-A' : audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none"
                  >
                    {isAdmin && (
                      <option value="All Parents">All Parents (Requires 2nd Approver)</option>
                    )}
                    {SCHOOL_CLASSES.map((cls) => (
                      <option key={cls} value={cls}>
                        {cls}
                      </option>
                    ))}
                    <option value="Staff">Staff Only</option>
                  </select>
                  {!isAdmin && (
                    <p className="text-[11px] text-slate-500 mt-1">
                      School-wide &ldquo;All Parents&rdquo; broadcasts require Admin / Principal
                      (2FA).
                    </p>
                  )}
                </div>

                <div>
                  <label
                    className="block text-xs font-semibold text-slate-700 mb-1"
                    htmlFor="noticeBody"
                  >
                    Message / WhatsApp Body *
                  </label>
                  <textarea
                    id="noticeBody"
                    rows={3}
                    required
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="Write clear notice text..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                </div>

                {isAdmin && (
                  <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={secondApprover}
                      onChange={(e) => setSecondApprover(e.target.checked)}
                      className="rounded text-blue-600"
                    />
                    <span>Second approver verified (Principal / Vice-Principal sign-off)</span>
                  </label>
                )}

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold transition cursor-pointer"
                >
                  Publish to Website &amp; Send WhatsApp Broadcast
                </button>
              </form>
            </>
          ) : (
            <div className="space-y-3 text-xs text-slate-700">
              <h3 className="text-base font-bold text-slate-900">
                {isParent ? 'WhatsApp Circular Delivery' : 'Accounts Notice Access'}
              </h3>
              <p>
                {isParent
                  ? 'Every official holiday, PTM, and emergency closure notice is published here and delivered instantly to opted-in parents on WhatsApp.'
                  : 'Accounts Office can view all parent and staff circulars here. Creating or broadcasting new notices is restricted to Class Teachers and Admin / Principal.'}
              </p>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900">
                <strong>Dual-Approval Safety:</strong> School-wide notices require two staff
                approvals before WhatsApp broadcast.
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

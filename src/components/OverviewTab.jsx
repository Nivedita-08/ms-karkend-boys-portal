import { Link } from 'react-router-dom';
import {
  ClipboardCheck,
  FileText,
  IndianRupee,
  Megaphone,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import { ROLE_META } from '../data/initialData';

const IDEA_CARDS = [
  {
    to: '/admissions',
    quote: '"Form mil gaya?"',
    title: '1 · Online Admission',
    desc: 'Instant WhatsApp confirmation + application number + status tracker.',
  },
  {
    to: '/fees',
    quote: '"Fees kab tak bharni hai?"',
    title: '2 · Fee & UPI Links',
    desc: 'Auto reminders, UPI payment link, instant PDF receipt & daily accounts report.',
  },
  {
    to: '/attendance',
    quote: '"Bachcha school pahuncha?"',
    title: '3 · Attendance Alerts',
    desc: 'Teacher marks by 9:30 AM; mid-morning absent alert with sick/leave reply.',
  },
  {
    to: '/results',
    quote: '"Result kab aayega?"',
    title: '4 · Results & PDF',
    desc: 'Roll number + DOB/OTP privacy lock, report card PDF & DigiLocker link.',
  },
  {
    to: '/notices',
    quote: '"Kal chhutti hai?"',
    title: '5 · One-Click Notices',
    desc: 'WhatsApp broadcast + searchable Notices page with delivery tracking.',
  },
];

const STACK_ITEMS = [
  { label: 'Database / ERP', badge: 'Unified Student DB', tone: 'emerald' },
  { label: 'WhatsApp API', badge: 'Utility Templates', tone: 'emerald' },
  { label: 'Payment Gateway', badge: 'UPI + AutoPay', tone: 'emerald' },
  { label: 'Data Safety', badge: 'DPDP Act 2023', tone: 'blue' },
];

export default function OverviewTab({
  role,
  notices,
  applications,
  fees,
  attendance,
  examChecklist,
  rolloutWeeks,
  onSendPendingReminders,
}) {
  const meta = ROLE_META[role];
  const visibleNotices =
    role === 'parent' ? notices.filter((n) => n.audience !== 'Staff') : notices;

  const presentCount = attendance.filter((s) => s.status === 'P').length;
  const absentCount = attendance.filter((s) => s.status === 'A').length;
  const replyCount = attendance.filter((s) => Boolean(s.parentReply)).length;

  const paidFeesTotal = fees
    .filter((f) => f.status === 'Paid')
    .reduce((sum, f) => sum + f.amount, 0);
  const pendingFeesTotal = fees
    .filter((f) => f.status !== 'Paid')
    .reduce((sum, f) => sum + f.amount, 0);
  const pendingCount = fees.filter((f) => f.status === 'Pending').length;
  const failedCount = fees.filter((f) => f.status === 'Failed').length;
  const examDone = examChecklist.filter((c) => c.done).length;
  const rolloutDone = rolloutWeeks.filter((w) => w.done).length;

  if (role === 'teacher') {
    return (
      <section className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-emerald-700 to-teal-700 text-white p-6 sm:p-8 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-emerald-100 text-xs font-semibold">
                <UserCheck className="w-3.5 h-3.5" /> {meta.badge} Workspace
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Class 5-A Teacher Desk — Morning Roll Call &amp; Parent Replies
              </h2>
              <p className="text-sm text-emerald-50">
                {meta.description}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/attendance"
                className="px-4 py-2.5 rounded-xl bg-white text-emerald-900 text-sm font-semibold hover:bg-emerald-50 transition"
              >
                Mark 9:30 AM Attendance
              </Link>
              <Link
                to="/notices"
                className="px-4 py-2.5 rounded-xl bg-slate-900/60 text-white text-sm font-semibold hover:bg-slate-900 transition border border-white/20"
              >
                Post Class Notice
              </Link>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Present Today (Class 5-A)</p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">
              {presentCount} / {attendance.length}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Absent Today</p>
            <p className="text-2xl font-extrabold text-rose-700 mt-1">{absentCount}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Parent Replies Received</p>
            <p className="text-2xl font-extrabold text-blue-700 mt-1">{replyCount}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Exam Release Checklist</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">
              {examDone} / {examChecklist.length}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/attendance"
            className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-emerald-400 transition shadow-sm space-y-2"
          >
            <Users className="w-6 h-6 text-emerald-700" />
            <h3 className="text-base font-bold text-slate-900">Daily Roll Call &amp; Alerts</h3>
            <p className="text-xs text-slate-600">
              Toggle P/A, fire 10:00 AM absent WhatsApp alerts, and inspect parent sick/leave
              replies.
            </p>
          </Link>
          <Link
            to="/results"
            className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-400 transition shadow-sm space-y-2"
          >
            <ClipboardCheck className="w-6 h-6 text-blue-700" />
            <h3 className="text-base font-bold text-slate-900">Exam Verification &amp; Results</h3>
            <p className="text-xs text-slate-600">
              Complete marks verification checklist and verify student report card PDFs.
            </p>
          </Link>
          <Link
            to="/notices"
            className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-amber-400 transition shadow-sm space-y-2"
          >
            <Megaphone className="w-6 h-6 text-amber-600" />
            <h3 className="text-base font-bold text-slate-900">Class 5-A Circulars</h3>
            <p className="text-xs text-slate-600">
              Publish homework or event circulars to Class 5-A parents and view staff notices.
            </p>
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">Staff &amp; Class Notices</h3>
            <Link to="/notices" className="text-xs font-semibold text-blue-700 hover:underline">
              Open Notice Board &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {visibleNotices.slice(0, 3).map((n) => (
              <div key={n.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="flex items-center gap-2 text-[11px] text-slate-500">
                  <span className="font-semibold text-blue-700">{n.audience}</span>
                  <span>&bull;</span>
                  <span>{n.date}</span>
                </div>
                <p className="text-sm font-bold text-slate-900 mt-0.5">{n.title}</p>
                <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (role === 'accounts') {
    return (
      <section className="space-y-6">
        <div className="rounded-2xl bg-gradient-to-r from-amber-600 to-blue-800 text-white p-6 sm:p-8 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/50 text-amber-200 text-xs font-semibold">
                <IndianRupee className="w-3.5 h-3.5" /> {meta.badge} Workspace
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold">
                Accounts Office — Fee Ledger, UPI Reminders &amp; Admission Verification
              </h2>
              <p className="text-sm text-amber-50">{meta.description}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/accounts"
                className="px-4 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold hover:bg-amber-50 transition"
              >
                Open Accounts Office
              </Link>
              <Link
                to="/fees"
                className="px-4 py-2.5 rounded-xl bg-slate-900/60 text-white text-sm font-semibold hover:bg-slate-900 transition border border-white/20"
              >
                Fees &amp; BHIM UPI
              </Link>
              <button
                type="button"
                onClick={onSendPendingReminders}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition cursor-pointer"
              >
                Send Pending UPI Reminders
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Collected Today (UPI)</p>
            <p className="text-2xl font-extrabold text-emerald-700 mt-1">
              ₹{paidFeesTotal.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Pending + Failed Dues</p>
            <p className="text-2xl font-extrabold text-amber-700 mt-1">
              ₹{pendingFeesTotal.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Pending / Failed Records</p>
            <p className="text-2xl font-extrabold text-rose-700 mt-1">
              {pendingCount} / {failedCount}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
            <p className="text-xs text-slate-500 font-medium">Admissions in Queue</p>
            <p className="text-2xl font-extrabold text-blue-700 mt-1">{applications.length}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            to="/accounts"
            className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-400 transition shadow-sm space-y-2"
          >
            <IndianRupee className="w-6 h-6 text-blue-700" />
            <h3 className="text-base font-bold text-slate-900">Accounts Office &amp; BHIM UPI</h3>
            <p className="text-xs text-slate-600">
              Manage fee challans, BHIM UPI QR/Intent API, CSV export, and daily reconciliation.
            </p>
          </Link>
          <Link
            to="/admissions"
            className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-amber-400 transition shadow-sm space-y-2"
          >
            <FileText className="w-6 h-6 text-amber-600" />
            <h3 className="text-base font-bold text-slate-900">Admission Document Verification</h3>
            <p className="text-xs text-slate-600">
              Review submitted applications and advance stages from Received to Admitted.
            </p>
          </Link>
          <Link
            to="/notices"
            className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-emerald-400 transition shadow-sm space-y-2"
          >
            <Megaphone className="w-6 h-6 text-emerald-700" />
            <h3 className="text-base font-bold text-slate-900">Office Circulars</h3>
            <p className="text-xs text-slate-600">
              View all staff &amp; parent fee-related announcements and delivery analytics.
            </p>
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      {role === 'admin' && (
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
            <p className="text-[11px] text-slate-500 font-medium">Applications</p>
            <p className="text-xl font-extrabold text-slate-900">{applications.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
            <p className="text-[11px] text-slate-500 font-medium">Fees Collected</p>
            <p className="text-xl font-extrabold text-emerald-700">
              ₹{paidFeesTotal.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
            <p className="text-[11px] text-slate-500 font-medium">Class 5-A Attendance</p>
            <p className="text-xl font-extrabold text-blue-700">
              {Math.round((presentCount / attendance.length) * 100)}%
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs">
            <p className="text-[11px] text-slate-500 font-medium">Active Notices</p>
            <p className="text-xl font-extrabold text-slate-900">{notices.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs col-span-2 sm:col-span-1">
            <p className="text-[11px] text-slate-500 font-medium">Rollout Progress</p>
            <p className="text-xl font-extrabold text-purple-700">
              {rolloutDone} / {rolloutWeeks.length} Wks
            </p>
          </div>
        </div>
      )}

      {/* Hero Banner */}
      <div className="rounded-2xl overflow-hidden shadow-md border border-slate-200 bg-white">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-6 sm:p-8 hero-gradient text-white flex flex-col justify-between">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/75 text-amber-300 text-xs font-semibold tracking-wide uppercase">
                <Sparkles className="w-3.5 h-3.5" />{' '}
                {role === 'admin'
                  ? 'Principal Command Center · All 5 Systems Live'
                  : 'A Website That Works, Not Just Shows'}
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold leading-tight">
                Stop Answering the Same 5 Office Phone Calls Every Day.
              </h2>
              <p className="text-sm sm:text-base text-blue-50 max-w-2xl">
                Most school websites are photo galleries. Parents still call for admission status,
                fee dates, absences, results, and holiday news. Explore all 5 automated systems live
                right here.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              {role === 'admin' && (
                <>
                  <Link
                    to="/staff"
                    className="px-4 py-2.5 rounded-xl bg-white text-blue-900 font-semibold text-sm hover:bg-amber-50 transition shadow-sm"
                  >
                    Staff Management
                  </Link>
                  <Link
                    to="/accounts"
                    className="px-4 py-2.5 rounded-xl bg-amber-400 text-slate-900 font-semibold text-sm hover:bg-amber-300 transition shadow-sm"
                  >
                    Accounts Office
                  </Link>
                  <Link
                    to="/whatsapp"
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 transition shadow-sm"
                  >
                    WhatsApp Automation
                  </Link>
                </>
              )}
              <Link
                to="/admissions"
                className={`px-4 py-2.5 rounded-xl font-semibold text-sm transition shadow-sm ${
                  role === 'admin'
                    ? 'bg-slate-900/80 text-white hover:bg-slate-900 border border-white/20'
                    : 'bg-white text-blue-900 hover:bg-amber-50'
                }`}
              >
                Apply for Admission
              </Link>
              <Link
                to="/fees"
                className="px-4 py-2.5 rounded-xl bg-slate-900/80 text-white font-semibold text-sm hover:bg-slate-900 transition border border-white/20"
              >
                Pay Fees via BHIM UPI
              </Link>
              <Link
                to="/results"
                className="px-4 py-2.5 rounded-xl bg-slate-900/80 text-white font-semibold text-sm hover:bg-slate-900 transition border border-white/20"
              >
                Check Results
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[240px] bg-slate-100">
            <img
              src={`${import.meta.env.BASE_URL}hero-school.jpg`}
              alt="M S KARKEND BOYS smart campus courtyard"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 left-3 right-3 bg-slate-900/80 backdrop-blur-sm text-white rounded-xl p-3 text-xs flex items-center justify-between">
              <span>
                <strong>Rule of thumb:</strong> Tag 1 week of office calls — automate the top 3
                first.
              </span>
              <span className="px-2 py-0.5 rounded bg-amber-400 text-slate-900 font-bold shrink-0 ml-2">
                5 Systems
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Parent Asks vs Website Does It Instead */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
              01 · The Idea
            </span>
            <h3 className="text-lg sm:text-xl font-bold text-slate-900 mt-2">
              &ldquo;Website pe dekho na!&rdquo; — Now There&apos;s Actually Something to See
            </h3>
          </div>
          <span className="text-xs text-slate-500">Click any card to open that page</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {IDEA_CARDS.map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="block text-left p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/40 transition group"
            >
              <p className="text-xs font-semibold text-amber-700 mb-1">{card.quote}</p>
              <p className="text-sm font-bold text-slate-900 group-hover:text-blue-700">
                {card.title}
              </p>
              <p className="text-xs text-slate-600 mt-1">{card.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Live Snapshot + Latest Notices */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-slate-900">
              {role === 'admin' ? 'All School & Staff Notices' : 'Latest School Notices'}
            </h3>
            <Link to="/notices" className="text-xs font-semibold text-blue-700 hover:underline">
              View all notices &rarr;
            </Link>
          </div>
          <div className="space-y-3">
            {visibleNotices.slice(0, 3).map((n) => (
              <div
                key={n.id}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span className="font-semibold text-blue-700">{n.audience}</span>
                    <span>&bull;</span>
                    <span>{n.date}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-900 mt-0.5">{n.title}</p>
                  <p className="text-xs text-slate-600 mt-0.5">{n.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 mb-1">Portal Stack &amp; Readiness</h3>
            <p className="text-xs text-slate-500 mb-4">
              Single source of truth for student records, fees &amp; alerts
            </p>
            <ul className="space-y-2.5 text-xs">
              {STACK_ITEMS.map((item) => (
                <li
                  key={item.label}
                  className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50"
                >
                  <span className="font-medium text-slate-700">{item.label}</span>
                  <span
                    className={`px-2 py-0.5 rounded font-semibold ${
                      item.tone === 'blue'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {item.badge}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {role === 'admin' ? (
            <Link
              to="/rollout"
              className="mt-4 w-full py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition text-center block"
            >
              Open 30-Day Rollout &amp; Developer Checklist
            </Link>
          ) : (
            <div className="mt-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-blue-700" />
              <span>
                Your parent data is protected under DPDP Act 2023. Report cards require Roll No +
                DOB.
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { BellRing, CheckCircle2, MessageCircle, Send, Sparkles, Users } from 'lucide-react';
import { buildBhimUpiUri } from '../utils/bhimUpi';

const AUDIENCE_OPTIONS = [
  { id: 'parents_all', label: 'Parents — All Parents (614 contacts)' },
  { id: 'parents_pending', label: 'Parents — Pending / Failed Fees Only' },
  { id: 'students_all', label: 'Students — Class 5-A & 8-B Broadcast' },
  { id: 'teachers_all', label: 'Teachers — All Teaching Staff' },
  { id: 'individual', label: 'Individual — Pick Parent / Student / Teacher' },
];

const CATEGORY_OPTIONS = [
  { id: 'info', label: 'General Information' },
  { id: 'notice', label: 'Official Notice' },
  { id: 'payment', label: 'BHIM UPI Payment Reminder' },
  { id: 'academic', label: 'Attendance / Exam Update' },
];

export default function WhatsAppAutomationTab({
  fees,
  teachers,
  students,
  automationRules,
  waLogs,
  onToggleRule,
  onSendDirectBroadcast,
  onSendPendingReminders,
}) {
  const [audienceType, setAudienceType] = useState('parents_all');
  const [category, setCategory] = useState('info');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [publishAsNotice, setPublishAsNotice] = useState(false);

  // Individual selection
  const [individualType, setIndividualType] = useState('parent'); // 'parent' | 'student' | 'teacher' | 'custom'
  const [selectedDirectoryId, setSelectedDirectoryId] = useState(students[0]?.id || '');
  const [customName, setCustomName] = useState('');
  const [customPhone, setCustomPhone] = useState('');

  // Selected fee for payment reminder attachment
  const pendingFees = fees.filter((f) => f.status !== 'Paid');
  const [selectedFeeId, setSelectedFeeId] = useState(pendingFees[0]?.id || fees[0]?.id || '');
  const activeFee = fees.find((f) => f.id === selectedFeeId) || pendingFees[0] || fees[0];

  const applyTemplate = (preset) => {
    if (preset === 'fee') {
      setAudienceType('parents_pending');
      setCategory('payment');
      setSubject('Fee Payment Reminder (BHIM UPI)');
      const feeRef = activeFee || { student: 'Student', amount: 12000, dueDate: '10 Dec 2026', id: 'FEE-101' };
      const upiLink = buildBhimUpiUri({
        amount: feeRef.amount,
        txnRef: feeRef.id,
        note: `${feeRef.id} School Fee`,
      });
      setMessage(
        `Namaste Parent! Your ward's school fee ₹${feeRef.amount.toLocaleString('en-IN')} is due on ${feeRef.dueDate}. Pay instantly via BHIM UPI: ${upiLink} — M S KARKEND BOYS`
      );
      setPublishAsNotice(false);
    } else if (preset === 'notice') {
      setAudienceType('parents_all');
      setCategory('notice');
      setSubject('Winter Uniform & Assembly Timing Notice');
      setMessage(
        'Important Notice: From 15 Dec 2026, morning assembly will start at 8:45 AM. Full winter uniform is mandatory for all students. — Principal, M S KARKEND BOYS'
      );
      setPublishAsNotice(true);
    } else if (preset === 'teachers') {
      setAudienceType('teachers_all');
      setCategory('info');
      setSubject('Staff Briefing & Attendance Compliance');
      setMessage(
        'Dear Teachers, please ensure Class Roll Call is submitted on the portal by 9:30 AM sharp and Term 1 marks checklist is verified by 4:00 PM today. — Principal'
      );
      setPublishAsNotice(true);
    } else if (preset === 'students') {
      setAudienceType('students_all');
      setCategory('academic');
      setSubject('Term 1 Revision & Science Project Schedule');
      setMessage(
        'Dear Students, Term 1 revision worksheets and Science Exhibition models must be submitted to your Class Teacher by Friday 11:00 AM. — M S KARKEND BOYS'
      );
      setPublishAsNotice(false);
    }
  };

  const resolveRecipientLabel = () => {
    if (audienceType === 'parents_all') return 'All Parents (614)';
    if (audienceType === 'parents_pending') {
      return `Parents with Pending Fees (${pendingFees.length})`;
    }
    if (audienceType === 'students_all') return 'All Students (Class 5-A & 8-B)';
    if (audienceType === 'teachers_all') return `All Teachers (${teachers.length})`;

    if (individualType === 'teacher') {
      const t = teachers.find((x) => x.id === selectedDirectoryId) || teachers[0];
      return t ? `${t.name} (${t.role} · ${t.phone})` : 'Teacher';
    }
    if (individualType === 'student' || individualType === 'parent') {
      const s = students.find((x) => x.id === selectedDirectoryId) || students[0];
      if (!s) return 'Recipient';
      return individualType === 'parent'
        ? `Parent of ${s.name} (${s.parentName} · ${s.phone})`
        : `Student: ${s.name} (${s.className} · ${s.phone})`;
    }
    return `${customName.trim() || 'Recipient'} (${customPhone.trim() || 'Mobile'})`;
  };

  const computedPreviewText = () => {
    const base = message.trim() || 'Type your WhatsApp message on the left to preview...';
    if (category === 'payment' && activeFee && !base.includes('upi://pay')) {
      const upiLink = buildBhimUpiUri({
        amount: activeFee.amount,
        txnRef: activeFee.id,
        note: `${activeFee.id} ${activeFee.student}`,
      });
      return `${base}\n\nBHIM UPI Link: ${upiLink}`;
    }
    return base;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const finalBody = computedPreviewText();
    onSendDirectBroadcast({
      audienceLabel: resolveRecipientLabel(),
      audienceType,
      category,
      subject: subject.trim() || 'Direct School Update',
      body: finalBody,
      publishAsNotice,
    });
    setSubject('');
    setMessage('');
  };

  return (
    <section className="space-y-6">
      {/* Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-5 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 text-emerald-200 text-xs font-bold">
            <MessageCircle className="w-3.5 h-3.5" /> Admin Direct WhatsApp Automation Center
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            Send Direct Information, Notices &amp; BHIM UPI Reminders
          </h2>
          <p className="text-xs text-emerald-100">
            Message Parents, Students, and Teachers directly from one console or toggle automated
            event triggers.
          </p>
        </div>
        <button
          type="button"
          onClick={onSendPendingReminders}
          className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-extrabold transition cursor-pointer"
        >
          Run Pending Fee Reminder Batch ({pendingFees.length})
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Direct Message Composer */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">
              Direct WhatsApp Message &amp; Reminder Composer
            </h3>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => applyTemplate('fee')}
                className="px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold hover:bg-amber-100 cursor-pointer"
              >
                + Fee &amp; BHIM UPI
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('notice')}
                className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-800 border border-blue-200 text-[11px] font-semibold hover:bg-blue-100 cursor-pointer"
              >
                + Parent Notice
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('students')}
                className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-800 border border-purple-200 text-[11px] font-semibold hover:bg-purple-100 cursor-pointer"
              >
                + Student Info
              </button>
              <button
                type="button"
                onClick={() => applyTemplate('teachers')}
                className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold hover:bg-emerald-100 cursor-pointer"
              >
                + Teacher Alert
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Target Audience *
                </label>
                <select
                  value={audienceType}
                  onChange={(e) => setAudienceType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {AUDIENCE_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Message Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.id} value={opt.id}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {audienceType === 'individual' && (
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'parent', label: 'Parent' },
                    { id: 'student', label: 'Student' },
                    { id: 'teacher', label: 'Teacher' },
                    { id: 'custom', label: 'Custom Number' },
                  ].map((kind) => (
                    <button
                      key={kind.id}
                      type="button"
                      onClick={() => {
                        setIndividualType(kind.id);
                        if (kind.id === 'teacher' && teachers[0]) {
                          setSelectedDirectoryId(teachers[0].id);
                        } else if ((kind.id === 'parent' || kind.id === 'student') && students[0]) {
                          setSelectedDirectoryId(students[0].id);
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg font-semibold border cursor-pointer ${
                        individualType === kind.id
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300'
                      }`}
                    >
                      {kind.label}
                    </button>
                  ))}
                </div>

                {individualType === 'custom' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      value={customName}
                      onChange={(e) => setCustomName(e.target.value)}
                      placeholder="Recipient Name"
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    />
                    <input
                      type="tel"
                      required
                      pattern="[0-9]{10}"
                      value={customPhone}
                      onChange={(e) => setCustomPhone(e.target.value)}
                      placeholder="10-digit WhatsApp mobile"
                      className="px-3 py-2 rounded-lg border border-slate-300 bg-white"
                    />
                  </div>
                ) : (
                  <select
                    value={selectedDirectoryId}
                    onChange={(e) => setSelectedDirectoryId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    {individualType === 'teacher'
                      ? teachers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name} ({t.role}) — {t.phone}
                          </option>
                        ))
                      : students.map((s) => (
                          <option key={s.id} value={s.id}>
                            {individualType === 'parent'
                              ? `${s.parentName} (Parent of ${s.name}, ${s.className}) — ${s.phone}`
                              : `${s.name} (${s.className}) — ${s.phone}`}
                          </option>
                        ))}
                  </select>
                )}
              </div>
            )}

            {category === 'payment' && activeFee && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 space-y-1.5">
                <label className="block font-semibold text-amber-900">
                  Attach BHIM UPI Payment Link From Fee Record:
                </label>
                <select
                  value={selectedFeeId}
                  onChange={(e) => setSelectedFeeId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-amber-300 bg-white"
                >
                  {fees.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.id} · {f.student} ({f.status}) — ₹{f.amount.toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Subject / Circular Title *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. PTM Schedule / Fee Reminder / Staff Briefing"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                WhatsApp Message Body *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write information, notice, or payment reminder..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2 text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={publishAsNotice}
                onChange={(e) => setPublishAsNotice(e.target.checked)}
                className="rounded text-emerald-600"
              />
              <span>Also publish this message on the School Notices &amp; Circulars page</span>
            </label>

            {/* Live WhatsApp Bubble Preview */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <p className="text-[11px] font-bold text-slate-500 uppercase">
                Live WhatsApp Preview → {resolveRecipientLabel()}
              </p>
              <div className="wa-bubble p-3 text-xs text-slate-900 whitespace-pre-wrap break-all">
                {computedPreviewText()}
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm transition cursor-pointer"
            >
              <Send className="w-4 h-4" /> Send Direct WhatsApp Message Now
            </button>
          </form>
        </div>

        {/* Right: Automated Rules & Recent Broadcasts */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-700" />
              <h3 className="text-base font-bold text-slate-900">
                Automated WhatsApp Trigger Rules
              </h3>
            </div>
            <p className="text-xs text-slate-500">
              Toggle automatic notifications sent to parents, students, and teachers without manual
              calls.
            </p>
            <div className="space-y-2.5">
              {automationRules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">{rule.name}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {rule.audience} · {rule.trigger}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleRule(rule.id)}
                    className={`shrink-0 px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      rule.enabled
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {rule.enabled ? 'ACTIVE' : 'PAUSED'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BellRing className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-slate-900">Recent WhatsApp Dispatches</h3>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                <Users className="w-3.5 h-3.5" /> {waLogs.length} total
              </span>
            </div>
            <div className="space-y-2 max-h-72 overflow-y-auto scrollbar-thin pr-1">
              {waLogs.slice(0, 5).map((log) => (
                <div
                  key={log.id}
                  className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-emerald-700 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {log.channel}
                    </span>
                    <span className="text-slate-400">{log.time}</span>
                  </div>
                  <p className="text-[11px] font-semibold text-slate-700">To: {log.to}</p>
                  <p className="text-[11px] text-slate-600 line-clamp-2">{log.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

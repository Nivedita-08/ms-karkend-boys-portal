import { useEffect, useRef, useState } from 'react';
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { CalendarCheck2, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { SCHOOL_CLASSES, WEEKLY_ATTENDANCE_CHART } from '../data/initialData';

Chart.register(BarController, BarElement, CategoryScale, LinearScale, Tooltip);

export default function AttendanceTab({
  role,
  attendance,
  leaveRequests,
  onToggleStatus,
  onSendAbsentAlerts,
  onSimulateReply,
  onSubmitLeave,
  onApproveLeaveTeacher,
  onApproveLeaveAdmin,
  onRejectLeave,
}) {
  const canvasRef = useRef(null);
  const absentees = attendance.filter((s) => s.status === 'A');
  const presentCount = attendance.filter((s) => s.status === 'P').length;
  const isStaff = role === 'teacher' || role === 'admin';
  const showPrincipalChart = role === 'admin';

  const [leaveForm, setLeaveForm] = useState({
    studentName: '',
    className: 'Class 5-A',
    parentName: '',
    parentPhone: '',
    fromDate: '',
    toDate: '',
    reason: '',
  });

  useEffect(() => {
    if (!showPrincipalChart) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const chart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: WEEKLY_ATTENDANCE_CHART.labels,
        datasets: [
          {
            label: 'Weekly Attendance %',
            data: WEEKLY_ATTENDANCE_CHART.values,
            backgroundColor: '#1d4ed8',
            borderRadius: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { min: 70, max: 100 },
        },
        plugins: {
          legend: { display: false },
        },
      },
    });

    return () => chart.destroy();
  }, [showPrincipalChart]);

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    onSubmitLeave({
      studentName: leaveForm.studentName.trim(),
      className: leaveForm.className,
      parentName: leaveForm.parentName.trim(),
      parentPhone: leaveForm.parentPhone.trim(),
      fromDate: leaveForm.fromDate,
      toDate: leaveForm.toDate,
      reason: leaveForm.reason.trim(),
    });
    setLeaveForm({
      studentName: '',
      className: 'Class 5-A',
      parentName: '',
      parentPhone: '',
      fromDate: '',
      toDate: '',
      reason: '',
    });
  };

  const renderLeaveSection = () => (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full">
            <CalendarCheck2 className="w-3.5 h-3.5" /> Mandatory Dual-Approval Leave System
          </span>
          <h3 className="text-lg font-bold text-slate-900 mt-2">
            Student Leave Requests (Teacher + Admin Approval Mandatory)
          </h3>
          <p className="text-xs text-slate-500">
            Every leave requires <strong>Step 1: Class Teacher Approval</strong> AND{' '}
            <strong>Step 2: Admin / Principal Approval</strong> before it is approved.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Apply for Leave Form */}
        <form
          onSubmit={handleLeaveSubmit}
          className="lg:col-span-5 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3 text-xs"
        >
          <h4 className="text-sm font-bold text-slate-900">Apply for Student Leave</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Student Name *</label>
              <input
                type="text"
                required
                value={leaveForm.studentName}
                onChange={(e) => setLeaveForm({ ...leaveForm, studentName: e.target.value })}
                placeholder="e.g. Aarav Sharma"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Class *</label>
              <select
                value={leaveForm.className}
                onChange={(e) => setLeaveForm({ ...leaveForm, className: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                {SCHOOL_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Parent Name *</label>
              <input
                type="text"
                required
                value={leaveForm.parentName}
                onChange={(e) => setLeaveForm({ ...leaveForm, parentName: e.target.value })}
                placeholder="e.g. Rajesh Sharma"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">WhatsApp Mobile *</label>
              <input
                type="tel"
                required
                pattern="[0-9]{10}"
                value={leaveForm.parentPhone}
                onChange={(e) => setLeaveForm({ ...leaveForm, parentPhone: e.target.value })}
                placeholder="10-digit mobile"
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">From Date *</label>
              <input
                type="date"
                required
                value={leaveForm.fromDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, fromDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">To Date *</label>
              <input
                type="date"
                required
                value={leaveForm.toDate}
                onChange={(e) => setLeaveForm({ ...leaveForm, toDate: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              />
            </div>
          </div>
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Reason for Leave *</label>
            <textarea
              rows={2}
              required
              value={leaveForm.reason}
              onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
              placeholder="Medical / family leave details..."
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold transition cursor-pointer"
          >
            Submit Leave Request
          </button>
        </form>

        {/* Leave Approvals List */}
        <div className="lg:col-span-7 space-y-3">
          {leaveRequests.map((req) => {
            const isRejected = req.status === 'Rejected';
            const isApproved = req.teacherApproved && req.adminApproved && !isRejected;

            return (
              <div
                key={req.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/80 space-y-2.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-blue-800 mr-2">{req.id}</span>
                    <span className="text-sm font-bold text-slate-900">{req.studentName}</span>{' '}
                    <span className="text-slate-500">({req.className})</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold ${
                      isRejected
                        ? 'bg-rose-100 text-rose-800'
                        : isApproved
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>

                <p className="text-slate-600">
                  <strong>Dates:</strong> {req.fromDate} to {req.toDate} ·{' '}
                  <strong>Reason:</strong> {req.reason}
                </p>

                {/* Mandatory 2-Step Gate */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div
                    className={`p-2 rounded-lg border flex items-center gap-1.5 ${
                      req.teacherApproved
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {req.teacherApproved ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      <strong>1. Teacher (Mandatory):</strong>{' '}
                      {req.teacherApproved ? `Approved (${req.teacherBy})` : 'Pending'}
                    </span>
                  </div>
                  <div
                    className={`p-2 rounded-lg border flex items-center gap-1.5 ${
                      req.adminApproved
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-600'
                    }`}
                  >
                    {req.adminApproved ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>
                      <strong>2. Admin (Mandatory):</strong>{' '}
                      {req.adminApproved ? `Approved (${req.adminBy})` : 'Pending'}
                    </span>
                  </div>
                </div>

                {!isRejected && !isApproved && (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {role === 'teacher' && !req.teacherApproved && (
                      <button
                        type="button"
                        onClick={() => onApproveLeaveTeacher(req.id)}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
                      >
                        Approve (Teacher Mandatory Step)
                      </button>
                    )}

                    {role === 'admin' && !req.adminApproved && (
                      <button
                        type="button"
                        disabled={!req.teacherApproved}
                        onClick={() => onApproveLeaveAdmin(req.id)}
                        className={`px-3 py-1.5 rounded-lg font-semibold ${
                          req.teacherApproved
                            ? 'bg-purple-700 hover:bg-purple-800 text-white cursor-pointer'
                            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        {req.teacherApproved
                          ? 'Final Approve (Admin Mandatory Step)'
                          : 'Waiting for Teacher Approval First'}
                      </button>
                    )}

                    {(role === 'teacher' || role === 'admin') && (
                      <button
                        type="button"
                        onClick={() => onRejectLeave(req.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-semibold cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  if (role === 'parent') {
    const parentStudents = attendance.filter((s) =>
      ['5A-01', '5A-03', '5A-05'].includes(s.roll)
    );
    return (
      <section className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                System 3 · Parent Attendance View
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">
                Today&apos;s Student Attendance Status
              </h2>
              <p className="text-xs text-slate-500">
                Teachers finalize roll call by 9:30 AM. If marked absent, an automated WhatsApp
                check-in arrives at 10:00 AM.
              </p>
            </div>

            <div className="space-y-3">
              {parentStudents.map((st) => (
                <div
                  key={st.roll}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {st.name}{' '}
                      <span className="text-xs font-mono text-slate-400 ml-1">
                        ({st.roll} · Class 5-A)
                      </span>
                    </p>
                    {st.parentReply && (
                      <p className="text-xs text-blue-700 mt-0.5">
                        Your reply sent to teacher: <strong>&ldquo;{st.parentReply}&rdquo;</strong>
                      </p>
                    )}
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      st.status === 'P'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {st.status === 'P' ? 'Present Today' : 'Absent — Alert Triggered'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Parent WhatsApp Reply Simulator
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              Reply &ldquo;sick&rdquo; or &ldquo;leave&rdquo; to an absent alert so the Class
              Teacher sees your reason immediately.
            </p>
            <div className="space-y-3 text-xs">
              {absentees.length === 0 ? (
                <p className="text-slate-500">No absent alerts active right now.</p>
              ) : (
                absentees.map((st) => (
                  <div
                    key={st.roll}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                  >
                    <div className="wa-template-box p-2.5 rounded-lg">
                      {st.name} aaj school nahi pahuncha/pahunchi (Class 5-A). Sab theek hai? Reply
                      karein. — M S KARKEND BOYS
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">Reply now:</span>
                      <button
                        type="button"
                        onClick={() => onSimulateReply(st.roll, 'Sick - fever today')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-blue-50 font-semibold cursor-pointer"
                      >
                        &ldquo;sick&rdquo;
                      </button>
                      <button
                        type="button"
                        onClick={() => onSimulateReply(st.roll, 'Family leave today')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-blue-50 font-semibold cursor-pointer"
                      >
                        &ldquo;leave&rdquo;
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {renderLeaveSection()}
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
                System 3 · Attendance Alerts
              </span>
              <h2 className="text-xl font-bold text-slate-900 mt-2">
                Class 5-A Daily Roll Call (9:30 AM)
              </h2>
              <p className="text-xs text-slate-500">
                Teacher marks on phone/tablet. Absent alerts fire at 10:00 AM. Late arrivals can
                switch A &rarr; P.
              </p>
            </div>
            {isStaff && (
              <button
                type="button"
                onClick={onSendAbsentAlerts}
                className="px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition cursor-pointer"
              >
                Run 10:00 AM Absent Alerts
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-100">
            {attendance.map((st) => {
              const isAbsent = st.status === 'A';
              return (
                <div
                  key={st.roll}
                  className="py-3 flex flex-wrap items-center justify-between gap-2"
                >
                  <div>
                    <p className="text-sm font-bold text-slate-900">
                      {st.name}{' '}
                      <span className="text-xs font-mono text-slate-400 ml-1">{st.roll}</span>
                    </p>
                    {st.parentReply && (
                      <p className="text-xs text-blue-700 mt-0.5">
                        Parent reply: <strong>&ldquo;{st.parentReply}&rdquo;</strong>
                      </p>
                    )}
                    {st.alertSent && (
                      <span className="inline-block text-[10px] text-emerald-700 font-semibold">
                        10:00 AM Alert Sent
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleStatus(st.roll, 'P')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        !isAbsent
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      P
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleStatus(st.roll, 'A')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        isAbsent
                          ? 'bg-rose-600 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      A
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              Parent WhatsApp Reply Simulator
            </h3>
            <p className="text-xs text-slate-500 mb-3">
              When an absent alert goes out, parents can reply &ldquo;sick&rdquo; or
              &ldquo;leave&rdquo; so the class teacher sees the reason immediately.
            </p>
            <div className="space-y-3 text-xs">
              {absentees.length === 0 ? (
                <p className="text-slate-500">
                  All students in Class 5-A are marked Present today.
                </p>
              ) : (
                absentees.map((st) => (
                  <div
                    key={st.roll}
                    className="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                  >
                    <div className="wa-template-box p-2.5 rounded-lg">
                      {st.name} aaj school nahi pahuncha/pahunchi (Class 5-A). Sab theek hai? Reply
                      karein. — M S KARKEND BOYS
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">Simulate parent reply:</span>
                      <button
                        type="button"
                        onClick={() => onSimulateReply(st.roll, 'Sick - fever today')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-blue-50 font-semibold cursor-pointer"
                      >
                        &ldquo;sick&rdquo;
                      </button>
                      <button
                        type="button"
                        onClick={() => onSimulateReply(st.roll, 'Family leave today')}
                        className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 hover:bg-blue-50 font-semibold cursor-pointer"
                      >
                        &ldquo;leave&rdquo;
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {showPrincipalChart ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
              <h3 className="text-base font-bold text-slate-900 mb-3">
                Weekly Class Attendance (Principal View)
              </h3>
              <div className="relative h-56">
                <canvas ref={canvasRef} />
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5 shadow-sm space-y-2 text-xs text-emerald-900">
              <h3 className="text-sm font-bold">Class 5-A Daily Summary</h3>
              <p>
                Present: <strong>{presentCount}</strong> · Absent:{' '}
                <strong>{absentees.length}</strong> · Replies received:{' '}
                <strong>{attendance.filter((s) => s.parentReply).length}</strong>
              </p>
              <p className="text-[11px] text-emerald-700">
                School-wide multi-class attendance analytics chart is visible in Admin / Principal
                role.
              </p>
            </div>
          )}
        </div>
      </div>

      {renderLeaveSection()}
    </section>
  );
}

import { useState } from 'react';

export default function RolloutTab({
  rolloutWeeks,
  onToggleWeek,
  devChecklist,
  onToggleDevItem,
}) {
  const [callsBefore, setCallsBefore] = useState(48);
  const [callsAfter, setCallsAfter] = useState(14);
  const [feesBefore, setFeesBefore] = useState(62);
  const [feesAfter, setFeesAfter] = useState(91);

  const drop =
    callsBefore > 0 ? Math.round(((callsBefore - callsAfter) / callsBefore) * 100) : 0;

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 30-Day Rollout Plan + Before/After Metrics */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
            09 · 30-Day Rollout Plan
          </span>
          <h2 className="text-lg font-bold text-slate-900">4-Week Implementation Tracker</h2>

          <div className="space-y-2.5 text-xs">
            {rolloutWeeks.map((w, idx) => (
              <label
                key={w.week}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={w.done}
                  onChange={() => onToggleWeek(idx)}
                  className="mt-0.5 rounded text-blue-600"
                />
                <div>
                  <span className="font-bold text-blue-800">Week {w.week}:</span>{' '}
                  <span className={w.done ? 'line-through text-slate-400' : 'text-slate-700'}>
                    {w.task}
                  </span>
                </div>
              </label>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 mb-2">
              Before vs After 30 Days (Editable Tracker)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50">
                <label className="block text-slate-500 mb-1">
                  Office calls / day (Before &rarr; After)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={callsBefore}
                    onChange={(e) => setCallsBefore(Number(e.target.value) || 0)}
                    className="w-16 px-2 py-1 rounded border border-slate-300 font-bold"
                  />
                  <span>&rarr;</span>
                  <input
                    type="number"
                    value={callsAfter}
                    onChange={(e) => setCallsAfter(Number(e.target.value) || 0)}
                    className="w-16 px-2 py-1 rounded border border-slate-300 font-bold text-emerald-700"
                  />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50">
                <label className="block text-slate-500 mb-1">
                  Fees paid on time % (Before &rarr; After)
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={feesBefore}
                    onChange={(e) => setFeesBefore(Number(e.target.value) || 0)}
                    className="w-16 px-2 py-1 rounded border border-slate-300 font-bold"
                  />
                  <span>&rarr;</span>
                  <input
                    type="number"
                    value={feesAfter}
                    onChange={(e) => setFeesAfter(Number(e.target.value) || 0)}
                    className="w-16 px-2 py-1 rounded border border-slate-300 font-bold text-emerald-700"
                  />
                </div>
              </div>
            </div>
            <p className="mt-2 text-xs font-semibold text-blue-800">
              Impact: {drop}% fewer office phone calls/day &amp; +{feesAfter - feesBefore}% on-time
              fee collection.
            </p>
          </div>
        </div>

        {/* Developer Questions & Monthly Check */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
              10 · Questions to Ask Your Developer
            </span>
            <h2 className="text-lg font-bold text-slate-900">Go-Live Verification Checklist</h2>
            <div className="space-y-2 text-xs">
              {devChecklist.map((d, idx) => (
                <div
                  key={d.sys}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-bold text-slate-900">{d.sys}</p>
                    <p className="text-slate-600 mt-0.5">{d.q}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleDevItem(idx)}
                    className={`shrink-0 px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                      d.live
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {d.live ? 'LIVE ✓' : 'PENDING'}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-2">
            <h3 className="text-sm font-bold text-slate-900">11 · Monthly Check</h3>
            <ul className="list-disc pl-4 text-xs text-slate-600 space-y-1">
              <li>Read failed WhatsApp deliveries and update wrong numbers.</li>
              <li>Review pending fees list and reminder wording.</li>
              <li>
                Ask 5 parents what still makes them call the office, and automate the next topic.
              </li>
              <li>
                Update notices, events, admission dates (keep photo gallery too, just not alone).
              </li>
              <li>Check daily backups, staff 2FA access, and mobile HTTPS forms.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

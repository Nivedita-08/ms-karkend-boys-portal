import { useState } from 'react';
import { ExternalLink, Lock } from 'lucide-react';
import { lookupResultSupabase } from '../services/portalApi';

export default function ResultsTab({ role, results, examChecklist, onToggleChecklist }) {
  const [roll, setRoll] = useState('');
  const [dob, setDob] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const isStaff = role === 'teacher' || role === 'admin';

  const performLookup = async (targetRoll, targetDob) => {
    const remoteRec = await lookupResultSupabase(targetRoll, targetDob);
    const rec =
      remoteRec ||
      results.find((r) => r.roll === targetRoll.trim() && r.dob === targetDob);
    if (!rec) {
      setLookupResult({ error: true });
    } else {
      setLookupResult({ record: rec });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(roll, dob);
  };

  const handleSample = (sampleRoll, sampleDob) => {
    setRoll(sampleRoll);
    setDob(sampleDob);
    performLookup(sampleRoll, sampleDob);
  };

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
            System 4 · Online Results + Report Card PDF
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-2">
            Student Result &amp; Report Card Portal
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            Privacy protected: requires <strong>Roll Number + Date of Birth</strong> (never roll
            number alone). Try Roll{' '}
            <button
              type="button"
              onClick={() => handleSample('1042', '2014-05-12')}
              className="text-blue-700 font-mono underline cursor-pointer"
            >
              1042 / 2014-05-12
            </button>{' '}
            or{' '}
            <button
              type="button"
              onClick={() => handleSample('1088', '2013-11-03')}
              className="text-blue-700 font-mono underline cursor-pointer"
            >
              1088 / 2013-11-03
            </button>
            .
          </p>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="resRoll">
                Roll Number *
              </label>
              <input
                id="resRoll"
                type="text"
                required
                value={roll}
                onChange={(e) => setRoll(e.target.value)}
                placeholder="e.g. 1042"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="resDob">
                Date of Birth *
              </label>
              <input
                id="resDob"
                type="date"
                required
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold text-sm transition cursor-pointer"
              >
                View Report Card
              </button>
            </div>
          </form>

          {lookupResult?.error && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
              Invalid Roll Number or Date of Birth. Privacy lock prevents viewing results without
              both fields matching.
            </div>
          )}

          {lookupResult?.record && (() => {
            const rec = lookupResult.record;
            const total = rec.subjects.reduce((acc, s) => acc + s.marks, 0);
            const maxTotal = rec.subjects.reduce((acc, s) => acc + s.max, 0);
            const pct = ((total / maxTotal) * 100).toFixed(1);

            return (
              <div className="p-5 rounded-xl border border-slate-200 bg-slate-50 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{rec.name}</h3>
                    <p className="text-xs text-slate-500">
                      {rec.className} &bull; Roll No: {rec.roll} &bull; {rec.term}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 no-print cursor-pointer"
                  >
                    Download / Print Report Card PDF
                  </button>
                </div>

                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 uppercase">
                      <th className="py-2">Subject</th>
                      <th className="py-2">Marks</th>
                      <th className="py-2">Grade</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {rec.subjects.map((s) => (
                      <tr key={s.name}>
                        <td className="py-2 font-medium text-slate-800">{s.name}</td>
                        <td className="py-2">
                          {s.marks} / {s.max}
                        </td>
                        <td className="py-2 font-bold text-blue-700">{s.grade}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="flex items-center justify-between p-3 rounded-lg bg-white border border-slate-200 text-xs font-bold">
                  <span>
                    Overall Score: {total} / {maxTotal}
                  </span>
                  <span className="text-emerald-700">{pct}% (Passed)</span>
                </div>

                <div className="text-xs text-slate-600">
                  <p className="font-semibold text-slate-700 mb-1">
                    Previous Years&apos; Report Cards:
                  </p>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {rec.prevYears.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })()}
        </div>

        <div className="lg:col-span-5 space-y-6">
          {isStaff ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-900">
                  Exam Office Release Checklist
                </h3>
                <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                  Staff 2FA
                </span>
              </div>
              <div className="space-y-2 text-xs">
                {examChecklist.map((item, idx) => (
                  <label
                    key={item.label}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-200 cursor-pointer"
                  >
                    <span className={item.done ? 'text-slate-900 font-medium' : 'text-slate-500'}>
                      {item.label}
                    </span>
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => onToggleChecklist(idx)}
                      className="rounded text-blue-600"
                    />
                  </label>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-2 text-xs text-slate-700">
              <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                <Lock className="w-4 h-4 text-blue-700" />
                <span>Report Card Privacy Lock</span>
              </div>
              <p>
                Student marks are never publicly searchable by roll number alone. Both Roll Number
                and registered Date of Birth are required before unlocking the PDF report card.
              </p>
            </div>
          )}

          <div className="bg-blue-50 rounded-2xl border border-blue-200 p-5 shadow-sm space-y-2">
            <h3 className="text-sm font-bold text-blue-900">
              CBSE / Board Marksheets via DigiLocker
            </h3>
            <p className="text-xs text-blue-800">
              Board marksheets and passing certificates are issued digitally through DigiLocker.
              Parents can access official signed copies directly.
            </p>
            <a
              href="https://www.digilocker.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 hover:underline"
            >
              Open DigiLocker Portal <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

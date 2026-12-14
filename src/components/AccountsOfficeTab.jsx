import { useState } from 'react';
import {
  Download,
  IndianRupee,
  PlusCircle,
  Printer,
  QrCode,
  Send,
  Webhook,
} from 'lucide-react';
import { BHIM_MERCHANT_CONFIG, buildBhimUpiUri } from '../utils/bhimUpi';

export default function AccountsOfficeTab({
  fees,
  lastWebhook,
  onOpenBhimCheckout,
  onViewReceipt,
  onCreateChallan,
  onSendSingleReminder,
  onSendPendingReminders,
}) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const [newChallan, setNewChallan] = useState({
    student: '',
    className: 'Class 5-A',
    parentName: '',
    parentPhone: '',
    quarter: 'Q4 (Jan–Mar)',
    amount: '12000',
    dueDate: '15 Jan 2027',
    sendWaNow: true,
  });

  const totalBilled = fees.reduce((sum, f) => sum + f.amount, 0);
  const collectedTotal = fees
    .filter((f) => f.status === 'Paid')
    .reduce((sum, f) => sum + f.amount, 0);
  const pendingTotal = fees
    .filter((f) => f.status !== 'Paid')
    .reduce((sum, f) => sum + f.amount, 0);
  const failedCount = fees.filter((f) => f.status === 'Failed').length;
  const collectionPct = totalBilled > 0 ? Math.round((collectedTotal / totalBilled) * 100) : 0;

  const filteredFees = fees.filter((f) => {
    const matchesStatus = statusFilter === 'All' || f.status === statusFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      f.student.toLowerCase().includes(q) ||
      f.className.toLowerCase().includes(q) ||
      f.id.toLowerCase().includes(q) ||
      (f.parentName || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleChallanSubmit = (e) => {
    e.preventDefault();
    onCreateChallan({
      student: newChallan.student.trim(),
      className: newChallan.className,
      parentName: newChallan.parentName.trim(),
      parentPhone: newChallan.parentPhone.trim(),
      quarter: newChallan.quarter.trim(),
      amount: Number(newChallan.amount) || 0,
      dueDate: newChallan.dueDate.trim(),
      sendWaNow: newChallan.sendWaNow,
    });
    setNewChallan({
      student: '',
      className: 'Class 5-A',
      parentName: '',
      parentPhone: '',
      quarter: 'Q4 (Jan–Mar)',
      amount: '12000',
      dueDate: '15 Jan 2027',
      sendWaNow: true,
    });
  };

  const handleExportCsv = () => {
    const headers = ['Fee ID', 'Student', 'Class', 'Parent', 'Phone', 'Quarter', 'Due Date', 'Amount', 'Status', 'Tx ID', 'UTR'];
    const rows = fees.map((f) => [
      f.id,
      f.student,
      f.className,
      f.parentName || '',
      f.parentPhone || '',
      f.quarter,
      f.dueDate,
      f.amount,
      f.status,
      f.txId || '',
      f.utr || '',
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'msk-accounts-ledger.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-900 text-white p-5 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 text-xs font-bold">
            <IndianRupee className="w-3.5 h-3.5" /> Accounts Office · BHIM UPI API Enabled
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            Accounts Office Ledger, BHIM UPI Gateway &amp; Challan Desk
          </h2>
          <p className="text-xs text-blue-100">
            Merchant VPA: <span className="font-mono font-semibold">{BHIM_MERCHANT_CONFIG.vpa}</span>{' '}
            · MCC {BHIM_MERCHANT_CONFIG.mcc} (Education) · Auto PDF Receipt Webhook
          </p>
        </div>
        <div className="flex flex-wrap gap-2 no-print">
          <button
            type="button"
            onClick={onSendPendingReminders}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" /> Blast Pending UPI Reminders
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-slate-900 text-xs font-semibold hover:bg-slate-100 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" /> Print Report
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
          <p className="text-[11px] text-slate-500 font-medium">Total Billed</p>
          <p className="text-xl font-extrabold text-slate-900 mt-0.5">
            ₹{totalBilled.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-emerald-200 p-4 shadow-xs">
          <p className="text-[11px] text-emerald-700 font-medium">Collected (BHIM UPI)</p>
          <p className="text-xl font-extrabold text-emerald-800 mt-0.5">
            ₹{collectedTotal.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-amber-200 p-4 shadow-xs">
          <p className="text-[11px] text-amber-700 font-medium">Pending / Unpaid</p>
          <p className="text-xl font-extrabold text-amber-800 mt-0.5">
            ₹{pendingTotal.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-rose-200 p-4 shadow-xs">
          <p className="text-[11px] text-rose-700 font-medium">Failed UPI Attempts</p>
          <p className="text-xl font-extrabold text-rose-700 mt-0.5">{failedCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-blue-200 p-4 shadow-xs col-span-2 lg:col-span-1">
          <p className="text-[11px] text-blue-700 font-medium">Collection Rate</p>
          <p className="text-xl font-extrabold text-blue-800 mt-0.5">{collectionPct}%</p>
        </div>
      </div>

      {/* Main Grid: Ledger + Challan Creator + Webhook */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fee Ledger Table */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Complete Fee &amp; BHIM UPI Transaction Ledger
              </h3>
              <p className="text-xs text-slate-500">
                Collect payments via BHIM QR/Intent or dispatch instant WhatsApp payment links
              </p>
            </div>
            <div className="flex items-center gap-2 no-print">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student / ID..."
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:outline-none"
              >
                <option value="All">All Status</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 uppercase">
                  <th className="py-2 pr-3">ID / Student</th>
                  <th className="py-2 pr-3">Period / Due</th>
                  <th className="py-2 pr-3">Amount</th>
                  <th className="py-2 pr-3">Status / UTR</th>
                  <th className="py-2 text-right no-print">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFees.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No matching fee records found.
                    </td>
                  </tr>
                ) : (
                  filteredFees.map((f) => {
                    const badgeClass =
                      f.status === 'Paid'
                        ? 'bg-emerald-100 text-emerald-800'
                        : f.status === 'Failed'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800';
                    const bhimLink = buildBhimUpiUri({
                      amount: f.amount,
                      txnRef: f.id,
                      note: `${f.id} ${f.student}`,
                    });
                    return (
                      <tr key={f.id} className="hover:bg-slate-50/70">
                        <td className="py-3 pr-3">
                          <p className="font-bold text-slate-900">
                            {f.student}{' '}
                            <span className="font-mono text-[11px] text-slate-400">({f.id})</span>
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {f.className}
                            {f.parentPhone ? ` · ${f.parentPhone}` : ''}
                          </p>
                        </td>
                        <td className="py-3 pr-3">
                          <p className="font-medium text-slate-800">{f.quarter}</p>
                          <p className="text-[11px] text-slate-500">Due: {f.dueDate}</p>
                        </td>
                        <td className="py-3 pr-3 font-extrabold text-slate-900">
                          ₹{f.amount.toLocaleString('en-IN')}
                        </td>
                        <td className="py-3 pr-3">
                          <span
                            className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${badgeClass}`}
                          >
                            {f.status}
                          </span>
                          {f.txId && (
                            <p className="font-mono text-[10px] text-slate-500 mt-0.5">
                              {f.txId}
                              {f.utr ? ` · UTR ${f.utr}` : ''}
                            </p>
                          )}
                        </td>
                        <td className="py-3 text-right space-x-1.5 whitespace-nowrap no-print">
                          {f.status === 'Paid' ? (
                            <button
                              type="button"
                              onClick={() => onViewReceipt(f)}
                              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-semibold cursor-pointer"
                            >
                              PDF Receipt
                            </button>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => onOpenBhimCheckout(f)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-semibold cursor-pointer"
                              >
                                <QrCode className="w-3.5 h-3.5" /> BHIM UPI
                              </button>
                              <button
                                type="button"
                                onClick={() => onSendSingleReminder(f, bhimLink)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold cursor-pointer"
                              >
                                <Send className="w-3 h-3" /> WhatsApp
                              </button>
                            </>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar: Create Fee Challan + BHIM UPI API Inspector */}
        <div className="lg:col-span-4 space-y-6 no-print">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-blue-700" />
              <h3 className="text-base font-bold text-slate-900">Create Fee Challan</h3>
            </div>
            <form onSubmit={handleChallanSubmit} className="space-y-2.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Student Name *</label>
                <input
                  type="text"
                  required
                  value={newChallan.student}
                  onChange={(e) => setNewChallan({ ...newChallan, student: e.target.value })}
                  placeholder="e.g. Ishaan Patel"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Class *</label>
                  <input
                    type="text"
                    required
                    value={newChallan.className}
                    onChange={(e) => setNewChallan({ ...newChallan, className: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Amount (₹) *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={newChallan.amount}
                    onChange={(e) => setNewChallan({ ...newChallan, amount: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Parent Name *</label>
                  <input
                    type="text"
                    required
                    value={newChallan.parentName}
                    onChange={(e) => setNewChallan({ ...newChallan, parentName: e.target.value })}
                    placeholder="e.g. Ramesh Patel"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">WhatsApp Mobile *</label>
                  <input
                    type="tel"
                    required
                    pattern="[0-9]{10}"
                    value={newChallan.parentPhone}
                    onChange={(e) => setNewChallan({ ...newChallan, parentPhone: e.target.value })}
                    placeholder="10 digits"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Fee Period</label>
                  <input
                    type="text"
                    required
                    value={newChallan.quarter}
                    onChange={(e) => setNewChallan({ ...newChallan, quarter: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Due Date</label>
                  <input
                    type="text"
                    required
                    value={newChallan.dueDate}
                    onChange={(e) => setNewChallan({ ...newChallan, dueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={newChallan.sendWaNow}
                  onChange={(e) => setNewChallan({ ...newChallan, sendWaNow: e.target.checked })}
                  className="rounded text-blue-600"
                />
                <span>Send BHIM UPI payment link via WhatsApp immediately</span>
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold transition cursor-pointer"
              >
                Generate Challan &amp; BHIM UPI Link
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Webhook className="w-4 h-4 text-emerald-700" />
                <h3 className="text-sm font-bold text-slate-900">BHIM UPI API &amp; Webhook</h3>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                LIVE SANDBOX
              </span>
            </div>
            <div className="text-[11px] text-slate-600 space-y-1">
              <p>
                <strong>Merchant ID:</strong> <span className="font-mono">{BHIM_MERCHANT_CONFIG.merchantId}</span>
              </p>
              <p>
                <strong>Callback URL:</strong>{' '}
                <span className="font-mono break-all">{BHIM_MERCHANT_CONFIG.callbackEndpoint}</span>
              </p>
            </div>
            <pre className="bg-slate-900 text-emerald-300 p-3 rounded-xl text-[10px] overflow-x-auto max-h-48">
              {JSON.stringify(
                lastWebhook || {
                  event: 'upi.gateway.ready',
                  merchantVpa: BHIM_MERCHANT_CONFIG.vpa,
                  mcc: BHIM_MERCHANT_CONFIG.mcc,
                  info: 'Click BHIM UPI on any pending fee to inspect live webhook payload.',
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

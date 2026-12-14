const FEE_SCHEDULE = [
  { group: 'Nursery – KG', amount: '₹9,500 / quarter' },
  { group: 'Class 1 – Class 5', amount: '₹12,000 / quarter' },
  { group: 'Class 6 – Class 8', amount: '₹14,500 / quarter' },
  { group: 'Class 9 – Class 12', amount: '₹17,000 / quarter' },
];

export default function FeesTab({
  fees,
  role,
  onPayUpi,
  onViewReceipt,
  onSendPendingReminders,
}) {
  const isOffice = role === 'accounts' || role === 'admin';
  const paidCount = fees.filter((f) => f.status === 'Paid').length;
  const pendingCount = fees.filter((f) => f.status === 'Pending').length;
  const failedCount = fees.filter((f) => f.status === 'Failed').length;
  const paidTotal = fees
    .filter((f) => f.status === 'Paid')
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Parent Fee Payment & UPI Link */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full">
              System 2 · Fee Reminders &amp; UPI Links
            </span>
            <h2 className="text-xl font-bold text-slate-900 mt-2">
              {isOffice
                ? 'Student Fee Collection Ledger'
                : 'Pay School Fees Online (Zero Queue)'}
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              {isOffice
                ? 'Accounts Desk view: mark UPI payments, inspect failed gateway attempts, and issue instant PDF receipts.'
                : 'Select a student record to generate a UPI payment link, pay instantly, and receive an automatic PDF receipt.'}
            </p>

            <div className="space-y-3">
              {fees.map((f) => {
                const badgeClass =
                  f.status === 'Paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : f.status === 'Failed'
                      ? 'bg-rose-100 text-rose-800'
                      : 'bg-amber-100 text-amber-800';
                return (
                  <div
                    key={f.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900">{f.student}</span>
                        <span className="text-xs text-slate-500">({f.className})</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${badgeClass}`}
                        >
                          {f.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">
                        {f.quarter} &bull; Due: {f.dueDate} &bull;{' '}
                        <strong className="text-slate-900">
                          ₹{f.amount.toLocaleString('en-IN')}
                        </strong>
                        {isOffice && f.txId && (
                          <span className="ml-2 font-mono text-[11px] text-slate-500">
                            ({f.txId})
                          </span>
                        )}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {f.status === 'Paid' ? (
                        <button
                          type="button"
                          onClick={() => onViewReceipt(f)}
                          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-slate-800 text-xs font-semibold hover:bg-slate-100 cursor-pointer"
                        >
                          View PDF Receipt
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onPayUpi(f)}
                          className="px-3.5 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer"
                        >
                          {isOffice ? 'Collect via BHIM UPI' : 'Pay via BHIM UPI'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reminder Schedule & RBI AutoPay Notice */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Automated Fee Reminder Schedule
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase">
                    <th className="py-2 pr-3">Reminder</th>
                    <th className="py-2 pr-3">When</th>
                    <th className="py-2">Channel</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-slate-800">Advance reminder</td>
                    <td className="py-2.5 pr-3 text-slate-600">Due date &minus; 3 days</td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-medium">
                        WhatsApp
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-slate-800">Due today</td>
                    <td className="py-2.5 pr-3 text-slate-600">Due date, 10:00 AM</td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-medium">
                        WhatsApp + Email
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-3 font-semibold text-slate-800">Overdue</td>
                    <td className="py-2.5 pr-3 text-slate-600">Due date + 5 days</td>
                    <td className="py-2.5">
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-medium">
                        WhatsApp + Call List
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
              <strong>UPI AutoPay Mandates:</strong> Supported for monthly/quarterly recurring fees
              via Razorpay / Cashfree / PhonePe PG. Per RBI e-mandate rules, a pre-debit notification
              is sent before each automatic debit.
            </div>
          </div>
        </div>

        {/* Right Sidebar: Office Daily Report OR Parent Payment Summary */}
        <div className="lg:col-span-5 space-y-6">
          {isOffice ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-bold text-slate-900">Accounts Daily Report</h3>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                  2FA Verified
                </span>
              </div>
              <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between mb-3 text-xs">
                <span className="font-semibold text-emerald-800">Total Collected</span>
                <span className="text-base font-extrabold text-emerald-900">
                  ₹{paidTotal.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 mb-4 text-center">
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <p className="text-[11px] text-emerald-700 font-semibold">Paid</p>
                  <p className="text-lg font-extrabold text-emerald-900">{paidCount}</p>
                </div>
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <p className="text-[11px] text-amber-700 font-semibold">Pending</p>
                  <p className="text-lg font-extrabold text-amber-900">{pendingCount}</p>
                </div>
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                  <p className="text-[11px] text-rose-700 font-semibold">Failed</p>
                  <p className="text-lg font-extrabold text-rose-900">{failedCount}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onSendPendingReminders}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                Send WhatsApp UPI Reminders to All Pending
              </button>
            </div>
          ) : (
            <div className="bg-blue-50 rounded-2xl border border-blue-200 p-5 sm:p-6 shadow-sm space-y-2 text-xs text-blue-900">
              <h3 className="text-base font-bold">Instant UPI &amp; Receipt Help</h3>
              <p>
                Pay using any UPI app (GPay, PhonePe, Paytm, BHIM). As soon as payment settles,
                your signed PDF receipt is sent automatically to WhatsApp and Email.
              </p>
              <p className="text-[11px] text-blue-700">
                Note: School-wide accounts ledger and bulk reminder triggers are visible only to
                Accounts Office &amp; Principal roles.
              </p>
            </div>
          )}

          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-3">
              Class Fee Schedule (Quarterly)
            </h3>
            <div className="space-y-2 text-xs">
              {FEE_SCHEDULE.map((row) => (
                <div
                  key={row.group}
                  className="flex justify-between p-2.5 rounded-lg bg-slate-50"
                >
                  <span>{row.group}</span>
                  <span className="font-bold">{row.amount}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

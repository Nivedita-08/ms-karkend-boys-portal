import { X } from 'lucide-react';
import { BHIM_MERCHANT_CONFIG } from '../utils/bhimUpi';

export default function ReceiptModal({ fee, onClose }) {
  if (!fee) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between no-print">
          <span className="text-sm font-bold">Official Fee Receipt (Auto-Generated PDF View)</span>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-800 cursor-pointer"
            aria-label="Close Receipt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h4 className="font-extrabold text-slate-900">M S KARKEND BOYS</h4>
                <p className="text-xs text-slate-500">
                  Automated BHIM UPI Fee Receipt · VPA: {BHIM_MERCHANT_CONFIG.vpa}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 text-xs font-bold">
                PAID
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <span className="text-slate-500">Student:</span> <strong>{fee.student}</strong>
              </div>
              <div>
                <span className="text-slate-500">Class:</span> <strong>{fee.className}</strong>
              </div>
              <div>
                <span className="text-slate-500">Period:</span> <strong>{fee.quarter}</strong>
              </div>
              <div>
                <span className="text-slate-500">Transaction ID:</span>{' '}
                <strong className="font-mono">{fee.txId}</strong>
              </div>
              {fee.utr && (
                <div>
                  <span className="text-slate-500">BHIM UTR / RRN:</span>{' '}
                  <strong className="font-mono">{fee.utr}</strong>
                </div>
              )}
              {fee.paymentMode && (
                <div>
                  <span className="text-slate-500">Mode:</span>{' '}
                  <strong>{fee.paymentMode}</strong>
                </div>
              )}
            </div>
            <div className="p-3 rounded-lg bg-slate-50 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700">Total Amount Paid (BHIM UPI)</span>
              <span className="font-extrabold text-slate-900">
                ₹{fee.amount.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Generated automatically via NPCI BHIM UPI Webhook. No physical signature required.
            </p>
          </div>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 cursor-pointer"
          >
            Print / Save as PDF
          </button>
        </div>
      </div>
    </div>
  );
}

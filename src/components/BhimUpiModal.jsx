import { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, Copy, ExternalLink, QrCode, Smartphone, X } from 'lucide-react';
import {
  BHIM_MERCHANT_CONFIG,
  buildBhimUpiUri,
  generateUtrNumber,
  isValidUpiVpa,
} from '../utils/bhimUpi';

export default function BhimUpiModal({ fee, onClose, onConfirmPayment, onFailPayment }) {
  const [mode, setMode] = useState('qr'); // 'qr' | 'collect'
  const [payerVpa, setPayerVpa] = useState('parent@upi');
  const [vpaError, setVpaError] = useState('');
  const [copied, setCopied] = useState(false);

  const txnRef = useMemo(() => {
    if (!fee) return '';
    return `MSK${fee.id.replace(/[^A-Z0-9]/g, '')}${String(Date.now()).slice(-6)}`;
  }, [fee]);

  if (!fee) return null;

  const upiUri = buildBhimUpiUri({
    amount: fee.amount,
    txnRef,
    note: `${fee.id} ${fee.student} ${fee.quarter}`,
  });

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleConfirm = () => {
    if (mode === 'collect' && !isValidUpiVpa(payerVpa)) {
      setVpaError('Please enter a valid UPI ID (e.g. name@okicici or 9876543210@ybl).');
      return;
    }
    setVpaError('');
    const txId = 'BHIM-' + Math.floor(10000000 + Math.random() * 89999999);
    const utr = generateUtrNumber();
    onConfirmPayment(fee.id, {
      txId,
      utr,
      payerVpa: mode === 'collect' ? payerVpa.trim() : 'bhim-qr@upi',
      paymentMode: mode === 'collect' ? 'BHIM UPI Collect' : 'BHIM UPI QR',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 no-print"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden border border-slate-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 bg-gradient-to-r from-orange-600 via-amber-600 to-emerald-700 text-white flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-amber-100">
              NPCI BHIM UPI Payment Gateway
            </p>
            <h3 className="text-sm font-extrabold">
              Pay ₹{fee.amount.toLocaleString('en-IN')} · {fee.student}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/20 cursor-pointer"
            aria-label="Close BHIM UPI Checkout"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-slate-900">
                {fee.id} · {fee.quarter}
              </p>
              <p className="text-slate-500">
                Merchant VPA: <span className="font-mono">{BHIM_MERCHANT_CONFIG.vpa}</span>
              </p>
            </div>
            <span className="text-base font-extrabold text-slate-900">
              ₹{fee.amount.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode('qr')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                mode === 'qr'
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" /> BHIM QR / Intent
            </button>
            <button
              type="button"
              onClick={() => setMode('collect')}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                mode === 'collect'
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" /> Enter UPI ID (VPA)
            </button>
          </div>

          {mode === 'qr' ? (
            <div className="flex flex-col items-center text-center space-y-3 p-4 rounded-xl border border-slate-200 bg-slate-50/70">
              <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-xs">
                <QRCodeSVG value={upiUri} size={164} includeMargin />
              </div>
              <p className="text-[11px] text-slate-600">
                Scan using <strong>BHIM</strong>, Google Pay, PhonePe, or Paytm
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 w-full">
                <a
                  href={upiUri}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-700 text-white text-xs font-semibold transition"
                >
                  Open BHIM / UPI App <ExternalLink className="w-3 h-3" />
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(upiUri)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer"
                >
                  <Copy className="w-3 h-3" /> {copied ? 'Copied!' : 'Copy UPI Link'}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-2 p-4 rounded-xl border border-slate-200 bg-slate-50/70">
              <label className="block text-xs font-semibold text-slate-700" htmlFor="bhimVpaInput">
                Parent / Payer UPI ID (VPA)
              </label>
              <input
                id="bhimVpaInput"
                type="text"
                value={payerVpa}
                onChange={(e) => setPayerVpa(e.target.value)}
                placeholder="e.g. rajesh@okicici or 9876543210@upi"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm font-mono bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
              {vpaError && <p className="text-[11px] text-rose-600 font-medium">{vpaError}</p>}
              <p className="text-[11px] text-slate-500">
                A BHIM UPI Collect request for ₹{fee.amount.toLocaleString('en-IN')} will be pushed
                to your UPI app.
              </p>
            </div>
          )}

          <div className="text-[10px] font-mono bg-slate-900 text-emerald-300 p-2.5 rounded-lg overflow-x-auto whitespace-nowrap">
            {upiUri}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={handleConfirm}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" /> Confirm BHIM Payment (Webhook)
            </button>
            {onFailPayment && (
              <button
                type="button"
                onClick={() => onFailPayment(fee.id)}
                className="py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold transition cursor-pointer"
              >
                Simulate Timeout
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

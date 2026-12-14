import { MessageCircle, X } from 'lucide-react';

export default function WaLogDrawer({ open, onClose, logs }) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-end no-print"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-emerald-700 text-white">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            <div>
              <h3 className="text-sm font-bold">Live WhatsApp &amp; Email Automation Log</h3>
              <p className="text-[11px] text-emerald-100">
                Every action on the portal triggers real-time templates
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-emerald-600 cursor-pointer"
            aria-label="Close WhatsApp Log"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
          {logs.map((log) => (
            <div
              key={log.id}
              className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs space-y-1.5"
            >
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span className="font-bold text-emerald-700">{log.channel}</span>
                <span>{log.time}</span>
              </div>
              <p className="text-[11px] font-semibold text-slate-700">To: {log.to}</p>
              <div className="wa-bubble p-2.5 text-xs text-slate-800">{log.text}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

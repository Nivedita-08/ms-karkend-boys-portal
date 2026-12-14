export default function ToastContainer({ toasts }) {
  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 space-y-2 no-print">
      {toasts.map((toast) => {
        const colors =
          toast.type === 'error' ? 'bg-rose-700 text-white' : 'bg-slate-900 text-white';
        return (
          <div
            key={toast.id}
            className={`${colors} px-4 py-2.5 rounded-xl shadow-lg text-xs font-medium flex items-center gap-2 max-w-sm`}
          >
            {toast.message}
          </div>
        );
      })}
    </div>
  );
}

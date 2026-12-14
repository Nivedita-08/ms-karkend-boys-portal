import { useState } from 'react';
import { CheckCircle2, Database, LogOut, ShieldCheck, X } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

export default function DbAuthModal({
  open,
  onClose,
  dbConnected,
  authUser,
  staffProfile,
  onSignIn,
  onSignOut,
}) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');
    const res = await onSignIn(email.trim(), password);
    setLoading(false);
    if (res?.error) {
      setErrorMsg(res.error.message);
    } else {
      setEmail('');
      setPassword('');
    }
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
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-bold">Supabase Database &amp; Staff Session</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-800 cursor-pointer"
            aria-label="Close Database Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
            <p className="font-bold text-slate-900">
              Connection Status:{' '}
              <span className={dbConnected ? 'text-emerald-700' : 'text-amber-700'}>
                {isSupabaseConfigured
                  ? dbConnected
                    ? 'Connected to Supabase'
                    : 'Configured (.env found) — Check SQL / Network'
                  : 'Local Persistence Mode (.env not set yet)'}
              </span>
            </p>
            {!isSupabaseConfigured && (
              <p className="text-slate-600">
                Data currently persists in browser <code className="font-mono">localStorage</code>.
                To save directly to your Supabase Postgres project{' '}
                <code className="font-mono">wltcgounkhakzvtqjqrq</code>, run{' '}
                <code className="font-mono">supabase/schema_complete.sql</code> in SQL Editor and
                add <code className="font-mono">VITE_SUPABASE_URL</code> &amp;{' '}
                <code className="font-mono">VITE_SUPABASE_PUBLISHABLE_KEY</code> to{' '}
                <code className="font-mono">.env</code>.
              </p>
            )}
          </div>

          {isSupabaseConfigured && (
            authUser ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4" /> Signed in as {authUser.email}
                </div>
                {staffProfile ? (
                  <p className="text-emerald-800">
                    Verified Staff: <strong>{staffProfile.full_name}</strong> (
                    {staffProfile.staff_role})
                  </p>
                ) : (
                  <p className="text-amber-800">
                    Signed in, but no matching row in <code className="font-mono">school_staff</code>{' '}
                    for RLS staff writes yet.
                  </p>
                )}
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-emerald-300 text-emerald-900 font-semibold hover:bg-emerald-100 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3">
                <div className="flex items-center gap-1.5 font-bold text-slate-800">
                  <ShieldCheck className="w-4 h-4 text-blue-700" />
                  <span>Staff Sign-In (Required for Staff RLS Writes)</span>
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Staff Email"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:outline-none"
                />
                {errorMsg && <p className="text-rose-600 font-medium">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-semibold cursor-pointer disabled:opacity-60"
                >
                  {loading ? 'Signing in...' : 'Sign In to Supabase'}
                </button>
              </form>
            )
          )}
        </div>
      </div>
    </div>
  );
}

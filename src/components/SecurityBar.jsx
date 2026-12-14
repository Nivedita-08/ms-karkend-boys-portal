import { Database, Lock, ShieldCheck } from 'lucide-react';
import { ROLE_META } from '../data/initialData';

export default function SecurityBar({ role, onRoleChange, dbConnected, onOpenDbModal }) {
  const meta = ROLE_META[role];

  return (
    <div className="bg-slate-900 text-slate-200 text-xs py-1.5 px-4 no-print">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
            <Lock className="w-3.5 h-3.5" /> HTTPS Secured
          </span>
          <span className="hidden sm:inline text-slate-400">|</span>
          <button
            type="button"
            onClick={onOpenDbModal}
            className={`inline-flex items-center gap-1 font-medium hover:underline cursor-pointer ${
              dbConnected ? 'text-emerald-400' : 'text-amber-300'
            }`}
          >
            <Database className="w-3.5 h-3.5" />
            {dbConnected ? 'Supabase Live' : 'Local Mode (.env pending)'}
          </button>
          <span className="hidden md:inline text-slate-400">|</span>
          <span className="hidden lg:inline text-slate-300">
            DPDP Act 2023 Compliant · Verifiable Parental Consent &amp; Role-Based Access
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1 text-amber-300 font-medium">
            <ShieldCheck className="w-3.5 h-3.5" /> {meta.badge}
          </span>
          <span className="text-slate-400">Active Role:</span>
          <select
            aria-label="Active User Role"
            value={role}
            onChange={(e) => onRoleChange(e.target.value)}
            className="bg-slate-800 text-white border border-slate-700 rounded-md px-2 py-0.5 text-xs font-medium focus:outline-none focus:ring-1 focus:ring-amber-400 cursor-pointer"
          >
            <option value="parent">Parent / Public</option>
            <option value="teacher">Class Teacher (2FA)</option>
            <option value="accounts">Accounts Office (2FA)</option>
            <option value="admin">Admin / Principal (2FA)</option>
          </select>
        </div>
      </div>
    </div>
  );
}

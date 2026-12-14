import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { ROLE_META, TABS } from '../data/initialData';

export default function RoleGuard({ role, requiredRoles, pageTitle, onRoleChange, children }) {
  if (requiredRoles.includes(role)) {
    return children;
  }

  const meta = ROLE_META[role];
  const allowedTabObjects = TABS.filter((t) => meta.allowedTabs.includes(t.id));

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm max-w-2xl mx-auto text-center space-y-4">
      <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center mx-auto">
        <ShieldAlert className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badgeClass}`}>
          {meta.badge}
        </span>
        <h2 className="text-xl font-extrabold text-slate-900 mt-2">
          {pageTitle} is Restricted for {meta.name}
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
          Under DPDP Act 2023 role-based access control, this page is only available to:{' '}
          <strong>{requiredRoles.map((r) => ROLE_META[r].name).join(', ')}</strong>.
        </p>
      </div>

      <div className="pt-2 space-y-2">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Switch to an authorized role
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {requiredRoles.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => onRoleChange(r)}
              className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold transition cursor-pointer"
            >
              Switch to {ROLE_META[r].name}
            </button>
          ))}
        </div>
      </div>

      <div className="pt-4 border-t border-slate-100 space-y-2">
        <p className="text-xs font-semibold text-slate-500">
          Or open a page available for {meta.name}:
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {allowedTabObjects.map((tab) => (
            <Link
              key={tab.id}
              to={tab.path}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-xs font-semibold text-slate-700 transition"
            >
              {tab.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

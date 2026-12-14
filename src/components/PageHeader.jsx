import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { ROLE_META } from '../data/initialData';

export default function PageHeader({ title, subtitle, role }) {
  const meta = ROLE_META[role];

  useEffect(() => {
    document.title = `${title} (${meta.badge}) — M S KARKEND BOYS`;
  }, [title, meta.badge]);

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 px-4 py-2.5 shadow-xs no-print">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500">
        <Link to="/" className="font-medium text-blue-700 hover:underline">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
        <span className="font-semibold text-slate-900">{title}</span>
        {subtitle && (
          <>
            <span className="hidden sm:inline text-slate-300">·</span>
            <span className="hidden sm:inline text-slate-500">{subtitle}</span>
          </>
        )}
      </nav>
      <div className="flex items-center gap-2.5">
        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${meta.badgeClass}`}>
          {meta.badge}
        </span>
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-blue-700 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Overview
        </Link>
      </div>
    </div>
  );
}

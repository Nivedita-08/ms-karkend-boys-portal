import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TABS } from '../data/initialData';

export default function NotFoundPage() {
  useEffect(() => {
    document.title = 'Page Not Found — M S KARKEND BOYS';
  }, []);

  return (
    <section className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center space-y-4">
      <p className="text-xs font-bold uppercase tracking-wider text-blue-700 bg-blue-50 inline-block px-3 py-1 rounded-full">
        404 · Page Not Found
      </p>
      <h2 className="text-2xl font-extrabold text-slate-900">
        This portal page does not exist.
      </h2>
      <p className="text-sm text-slate-600 max-w-md mx-auto">
        Choose one of the 5 automated school systems or return to the main overview.
      </p>
      <div className="flex flex-wrap justify-center gap-2 pt-2">
        {TABS.map((tab) => (
          <Link
            key={tab.id}
            to={tab.path}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-xs font-semibold text-slate-800 transition"
          >
            {tab.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

import { Link } from 'react-router-dom';
import { ROLE_META, TABS } from '../data/initialData';

export default function Footer({ role }) {
  const meta = ROLE_META[role];
  const visibleTabs = TABS.filter((tab) => meta.allowedTabs.includes(tab.id));

  return (
    <footer className="bg-white border-t border-slate-200 py-5 px-4 text-xs text-slate-500 no-print">
      <div className="max-w-7xl mx-auto space-y-3">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          <span className="font-semibold text-slate-700">{meta.badge} Pages:</span>
          {visibleTabs.map((tab) => (
            <Link
              key={tab.id}
              to={tab.path}
              className="hover:text-blue-700 hover:underline transition"
            >
              {tab.label}
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <span>
            M S KARKEND BOYS · Built from <strong>The School Website Automation Checklist</strong>{' '}
            (Ganesh Debnath)
          </span>
          <span>
            DPDP Act 2023 · NPCI UPI AutoPay · WhatsApp Business Platform · CBSE DigiLocker
          </span>
        </div>
      </div>
    </footer>
  );
}

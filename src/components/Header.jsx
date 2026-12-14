import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, MessageCircle, X } from 'lucide-react';
import { ROLE_META, TABS } from '../data/initialData';

export default function Header({ role, waLogCount, onOpenWaLog }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const meta = ROLE_META[role];
  const visibleTabs = TABS.filter((tab) => meta.allowedTabs.includes(tab.id));

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center gap-3 min-w-0 text-left"
          >
            <div className="w-10 h-10 rounded-xl hero-gradient flex items-center justify-center text-white font-extrabold text-lg shrink-0 shadow-sm">
              MSK
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold text-slate-900 truncate">
                  M S KARKEND BOYS
                </h1>
                <span
                  className={`hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}
                >
                  {meta.badge}
                </span>
              </div>
              <p className="text-xs text-slate-500 truncate">Automated Parent &amp; Office Portal</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenWaLog}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 text-xs font-semibold transition cursor-pointer"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="hidden sm:inline">WhatsApp Log</span>
              <span className="bg-emerald-600 text-white rounded-full px-1.5 py-0.2 text-[10px]">
                {waLogCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1.5 pb-3 overflow-x-auto scrollbar-thin">
          {visibleTabs.map((tab) => (
            <NavLink
              key={tab.id}
              to={tab.path}
              end={tab.path === '/'}
              className={({ isActive }) =>
                `tab-btn px-3.5 py-2 rounded-lg text-sm font-medium transition whitespace-nowrap ${
                  isActive ? 'active' : 'text-slate-700 hover:bg-slate-100'
                }`
              }
            >
              {tab.label}
            </NavLink>
          ))}
        </nav>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <nav className="lg:hidden pb-3 grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {visibleTabs.map((tab) => (
              <NavLink
                key={tab.id}
                to={tab.path}
                end={tab.path === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `tab-btn px-3 py-2 rounded-lg text-xs font-medium text-left transition ${
                    isActive ? 'active' : 'text-slate-700 bg-slate-50 hover:bg-slate-100'
                  }`
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>
        )}
      </div>
    </header>
  );
}

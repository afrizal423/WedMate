import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Lock,
  HeartHandshake,
  Wallet,
  Scale,
  CheckSquare,
  Cpu,
  Settings,
  X,
} from 'lucide-react';
import { useAppStore } from '@/store/app.store';
import { DICTIONARY } from '@/constants/i18n';
import { cn } from '@/utils/cn';

interface AppSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function AppSidebar({ mobileOpen, onCloseMobile }: AppSidebarProps) {
  const language = useAppStore((s) => s.language);
  const t = DICTIONARY[language].nav;

  const primaryLinks = [
    { to: '/dashboard', label: t.dashboard, icon: LayoutDashboard },
    { to: '/private', label: t.privateSpace, icon: Lock },
    { to: '/workspace', label: t.ourWedding, icon: HeartHandshake },
  ];

  const planningLinks = [
    { to: '/budget', label: t.budget, icon: Wallet },
    { to: '/vendors', label: t.vendors, icon: Scale },
    { to: '/tasks', label: t.tasks, icon: CheckSquare },
  ];

  const systemLinks = [
    { to: '/ai-lab', label: t.aiLab, icon: Cpu },
    { to: '/settings', label: t.settings, icon: Settings },
  ];

  const renderGroup = (
    heading: string,
    links: { to: string; label: string; icon: typeof LayoutDashboard }[]
  ) => (
    <div className="space-y-1">
      <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#6B6257]">
        {heading}
      </p>
      {links.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={onCloseMobile}
            className={({ isActive }) =>
              cn(
                'flex min-h-[44px] items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'border border-[#B89A63]/50 bg-[#E8DCC8]/60 font-semibold text-[#38332E]'
                  : 'text-[#38332E] hover:bg-[#E8DCC8]/30'
              )
            }
          >
            <Icon className="h-4 w-4 shrink-0 text-[#493E33]" aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </div>
  );

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-[#FFFDF9] px-4 py-6">
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <NavLink to="/dashboard" className="flex items-center gap-2.5" onClick={onCloseMobile}>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#493E33] font-serif text-base font-semibold text-[#FFFDF9]">
              W
            </span>
            <div>
              <span className="block font-serif text-xl font-semibold leading-none text-[#38332E]">
                WedMate
              </span>
              <span className="text-[11px] text-[#6B6257]">Two Hearts. One Plan.</span>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#38332E] hover:bg-[#F8F5EF] lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Main navigation" className="space-y-6">
          {renderGroup('Core Spaces', primaryLinks)}
          {renderGroup('Wedding Planning', planningLinks)}
          {renderGroup('Intelligence & System', systemLinks)}
        </nav>
      </div>

      <div className="rounded-lg border border-[#E9E1D5] bg-[#F8F5EF] p-3 text-xs text-[#6B6257]">
        <p className="font-semibold text-[#38332E]">Privacy Boundary</p>
        <p className="mt-1 leading-relaxed">
          Private notes stay in local IndexedDB and run on-device only.
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-[#E9E1D5] lg:block">
        {navContent}
      </aside>

      {mobileOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-[#38332E]/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-72 max-w-[85vw] border-r border-[#E9E1D5]">
            {navContent}
          </aside>
        </div>
      ) : null}
    </>
  );
}

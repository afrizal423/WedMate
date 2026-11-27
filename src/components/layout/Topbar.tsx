import { Menu, Wifi, WifiOff, Globe } from 'lucide-react';
import { useAppStore } from '@/store/app.store';
import { DICTIONARY } from '@/constants/i18n';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

export function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const user = useAppStore((s) => s.user);
  const workspace = useAppStore((s) => s.workspace);
  const isOnline = useAppStore((s) => s.isOnline);
  const pendingSyncCount = useAppStore((s) => s.pendingSyncCount);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const t = DICTIONARY[language].common;

  return (
    <header className="sticky top-0 z-30 flex min-h-[64px] items-center justify-between gap-3 border-b border-[#E9E1D5] bg-[#FFFDF9]/95 px-4 backdrop-blur-sm sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E9E1D5] px-3 text-sm font-medium text-[#38332E] hover:bg-[#F8F5EF] lg:hidden"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>Menu</span>
        </button>

        <div className="hidden sm:block">
          <p className="text-sm font-medium text-[#38332E]">
            {workspace ? workspace.title : 'Personal & Sample Planning'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#E9E1D5] bg-[#F8F5EF] px-2.5 py-1.5 text-xs font-medium text-[#38332E]"
          title={isOnline ? 'Connected' : 'Working offline'}
        >
          {isOnline ? (
            <Wifi className="h-3.5 w-3.5 text-[#46664C]" aria-hidden="true" />
          ) : (
            <WifiOff className="h-3.5 w-3.5 text-[#9B433D]" aria-hidden="true" />
          )}
          <span>{isOnline ? t.onlineBadge : t.offlineBadge}</span>
          {pendingSyncCount > 0 ? (
            <span className="ml-1 rounded bg-[#E8DCC8] px-1.5 py-0.5 text-[11px] font-semibold text-[#38332E]">
              {pendingSyncCount} queued
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => setLanguage(language === 'en' ? 'id' : 'en')}
          aria-label="Switch language"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#38332E] hover:bg-[#F8F5EF]"
        >
          <Globe className="h-3.5 w-3.5 text-[#493E33]" aria-hidden="true" />
          <span>{language === 'en' ? 'EN' : 'ID'}</span>
        </button>

        {user ? (
          <div className="hidden items-center gap-2 rounded-lg border border-[#E9E1D5] bg-[#F8F5EF] px-3 py-1.5 text-xs text-[#38332E] md:flex">
            <span className="h-2 w-2 rounded-full bg-[#46664C]" aria-hidden="true" />
            <span className="max-w-[140px] truncate font-medium">
              {user.displayName || user.email}
            </span>
          </div>
        ) : null}
      </div>
    </header>
  );
}

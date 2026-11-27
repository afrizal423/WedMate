import { useState, type ReactNode } from 'react';
import { AppSidebar } from './AppSidebar';
import { Topbar } from './Topbar';
import { useAppStore } from '@/store/app.store';

export function AppShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const announcement = useAppStore((s) => s.remoteFlags.announcementBanner);

  return (
    <div className="flex min-h-screen bg-[#F8F5EF] text-[#38332E]">
      <AppSidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileMenu={() => setMobileOpen(true)} />
        {announcement ? (
          <div className="border-b border-[#B89A63]/40 bg-[#E8DCC8]/60 px-4 py-2 text-center text-xs font-medium text-[#38332E]">
            {announcement}
          </div>
        ) : null}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}

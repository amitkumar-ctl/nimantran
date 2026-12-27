import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Logo } from '@/components/ui/Logo';
import { UserMenu } from './UserMenu';
import { BottomTabs, DashboardNav, NavLinks } from './DashboardNav';
import { InviteSwitcher } from './InviteSwitcher';

export const metadata: Metadata = {
  title: 'Dashboard',
  robots: { index: false, follow: false },
};

export default function DashboardLayout({ children }: LayoutProps<'/dashboard'>) {
  return (
    <div className="min-h-dvh bg-cream">
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur print:hidden">
        <div className="container-page flex h-16 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-4">
            <Logo />
            {/* The invite's tabs; none on /dashboard itself (all invites, or a new one). */}
            <Suspense fallback={<NavLinks pathname="/dashboard" />}>
              <DashboardNav />
            </Suspense>
          </div>
          <UserMenu />
        </div>
      </header>
      {/* On an invite's pages: which invite, switch to another, all invites, new invite. While making a new invite: back to all invites.
          Not sticky, so the pages' sticky previews keep their place. */}
      <Suspense fallback={null}>
        <InviteSwitcher />
      </Suspense>
      {/* Room for the phone tab bar at the bottom. */}
      <main className="pb-20 lg:pb-0 print:pb-0">{children}</main>
      <Suspense fallback={null}>
        <BottomTabs />
      </Suspense>
    </div>
  );
}

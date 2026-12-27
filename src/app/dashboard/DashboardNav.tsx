'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { BookHeart, HeartHandshake, IdCard, Mail, Send, Users, type LucideIcon } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';
import { calmOccasion } from '@/lib/occasions';

/*
 * The menu is the open invite's parts (an account can have several: one
 * wedding, one engagement, any number of birthdays…; the account menu lists them): edit it, share it, and what comes back (guests, shagun,
 * blessings). On computers it's the top menu; on phones and tablets a bottom tab bar.
 */

type Section = 'invite' | 'share' | 'cards' | 'guests' | 'shagun' | 'blessings';

const ITEMS: { section: Section; label: string; short: string; icon: LucideIcon; sub: string }[] = [
  { section: 'invite', label: 'My invite', short: 'Invite', icon: Mail, sub: '' },
  { section: 'share', label: 'Share', short: 'Share', icon: Send, sub: '/share' },
  { section: 'cards', label: 'Family cards', short: 'Cards', icon: IdCard, sub: '/cards' },
  { section: 'guests', label: 'Guests', short: 'Guests', icon: Users, sub: '/guests' },
  { section: 'shagun', label: 'Shagun', short: 'Shagun', icon: BookHeart, sub: '/shagun' },
  { section: 'blessings', label: 'Blessings', short: 'Blessings', icon: HeartHandshake, sub: '/blessings' },
];

/** The open invite's tabs: a prayer meeting (calm) has no shagun, and its guests leave condolence messages, not blessings. */
function useItems(inviteId: string | null) {
  const { data } = useQuery({ queryKey: queryKeys.invites, queryFn: api.listInvites, enabled: !!inviteId });
  const occasion = data?.find((i) => i.id === inviteId)?.occasion;
  if (!occasion || !calmOccasion(occasion)) return ITEMS;
  return ITEMS.filter((i) => i.section !== 'shagun').map((i) => (i.section === 'blessings' ? { ...i, label: 'Messages', short: 'Messages' } : i));
}

/** Which part of the app this path belongs to, and the invite it's about (if any). */
export function sectionOf(pathname: string): { section: Section | null; inviteId: string | null } {
  const m = pathname.match(/^\/dashboard\/invites\/([^/]+)(\/[^/]+)?/);
  if (m) {
    const part = m[2] ?? '';
    const section: Section = part === '/share' || part === '/video' ? 'share' : part === '/cards' ? 'cards' : part === '/guests' ? 'guests' : part === '/shagun' ? 'shagun' : part === '/blessings' ? 'blessings' : 'invite';
    return { section, inviteId: m[1] };
  }
  const generic = pathname.match(/^\/dashboard\/(share|cards|guests|shagun|blessings)/)?.[1] as Section | undefined;
  return { section: generic ?? (pathname === '/dashboard' ? 'invite' : null), inviteId: null };
}

/** Where a menu item goes: straight to this invite's page when we know it, else the page that finds it. */
const hrefFor = (sub: string, section: Section, inviteId: string | null) =>
  inviteId ? `/dashboard/invites/${inviteId}${sub}` : section === 'invite' ? '/dashboard' : `/dashboard/${section}`;

export function DashboardNav() {
  return <NavLinks pathname={usePathname()} />;
}

/** Top menu (computers and tablets). Also the instant placeholder inside <Suspense>. */
export function NavLinks({ pathname }: { pathname: string }) {
  const { section, inviteId } = sectionOf(pathname);
  const items = useItems(inviteId);
  // /dashboard itself is all invites, or starting a new one: no invite is open, so no invite tabs.
  if (pathname === '/dashboard') return null;
  return (
    <nav aria-label="App" className="hidden items-center gap-1 lg:flex">
      {items.map(({ section: s, label, icon: Icon, sub }) => {
        const on = section === s;
        return (
          <Link key={s} href={hrefFor(sub, s, inviteId)} aria-current={on ? 'page' : undefined} data-tour={`nav-${s}`}
            className={`btn btn-sm gap-1.5 px-2.5 xl:px-3 ${on ? 'bg-cream-2 text-maroon' : 'btn-ghost'}`}>
            <Icon className="h-4 w-4" /> {label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Bottom tab bar on phones. */
export function BottomTabs() {
  const pathname = usePathname();
  const { section, inviteId } = sectionOf(pathname);
  const items = useItems(inviteId);
  if (pathname === '/dashboard') return null;
  return (
    <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden">
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
        {items.map(({ section: s, short, icon: Icon, sub }) => {
          const on = section === s;
          return (
            <li key={s}>
              <Link href={hrefFor(sub, s, inviteId)} aria-current={on ? 'page' : undefined} data-tour={`nav-${s}`}
                className={`flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold ${on ? 'text-maroon' : 'text-muted'}`}>
                <span className={`grid h-7 w-11 place-items-center rounded-full ${on ? 'bg-cream-2' : ''}`}><Icon className="h-5 w-5" /></span>
                {short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

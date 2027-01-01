'use client';

/*
 * The row under the dashboard header on an invite's pages: which invite this
 * is, a menu to jump to another one (on the same tab: Guests stays Guests),
 * all invites, and a new invite. While making a new invite (the invite tabs
 * are hidden then), it says so and leads back to all invites. An account can have one wedding and one
 * engagement invite, and any number for other occasions (a birthday, a puja…).
 */
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, ChevronDown, Mails, Plus } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';
import { namesOf, OCCASION_EMOJI, OCCASION_INFO } from '@/lib/occasions';

export function InviteSwitcher() {
  const pathname = usePathname();
  const m = pathname.match(/^\/dashboard\/invites\/([^/]+)(\/.*)?$/);
  const id = m?.[1] ?? null;
  const rest = m?.[2] ?? '';
  // Only the tabs every invite has; deeper pages (a family card…) go to that tab.
  const tab = rest.match(/^\/(share|video|cards|guests|shagun|blessings|edit)/)?.[0] ?? '';
  const params = useSearchParams();
  // On /dashboard: making a new invite (from New invite, an occasion or a design), not the list of all invites.
  const making = pathname === '/dashboard' && (params.get('new') === '1' || params.has('occasion') || params.has('template'));
  const { data: invites } = useQuery({ queryKey: queryKeys.invites, queryFn: api.listInvites, enabled: !!id || making });
  // Open on this page only: moving to another page closes it.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const setOpen = (o: boolean | ((was: boolean) => boolean)) => setOpenAt((typeof o === 'function' ? o(open) : o) ? pathname : null);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpenAt(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpenAt(null); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  // Making a new invite while the account has some: say so, with the way back to them.
  if (making && invites?.length) {
    return (
      <div className="border-b border-line bg-cream-2/60 print:hidden">
        <div className="container-page flex h-11 items-center justify-between gap-2 text-sm">
          <Link href="/dashboard?all=1" className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-maroon hover:bg-white">
            <ArrowLeft className="h-4 w-4" /> All invites <span className="rounded-full bg-white px-1.5 text-[11px] font-semibold text-muted">{invites.length}</span>
          </Link>
          <span className="flex items-center gap-1.5 font-semibold text-maroon-900"><Plus className="h-4 w-4" /> New invite</span>
        </div>
      </div>
    );
  }

  const current = invites?.find((i) => i.id === id);
  if (!id || !current) return null;
  const others = invites!.length - 1;

  return (
    <div className="border-b border-line bg-cream-2/60 print:hidden">
      <div className="container-page flex h-11 items-center justify-between gap-2 text-sm">
        <div ref={box} className="relative min-w-0">
          <button type="button" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}
            className="flex min-w-0 items-center gap-1.5 rounded-lg px-2 py-1 hover:bg-white">
            <span aria-hidden="true">{OCCASION_EMOJI[current.occasion]}</span>
            <span className="truncate font-semibold text-maroon-900">{namesOf(current.partner1, current.partner2)}</span>
            <span className="hidden flex-none text-muted sm:inline">· {OCCASION_INFO[current.occasion].title}</span>
            {others > 0 && <span className="flex-none rounded-full bg-white px-1.5 text-[11px] font-semibold text-muted">+{others}</span>}
            <ChevronDown className="h-4 w-4 flex-none text-muted" />
            <span className="sr-only">Switch invite</span>
          </button>
          {open && (
            <div role="menu" className="absolute left-0 z-40 mt-1 w-72 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-white py-1 shadow-lg">
              <p className="px-4 pt-2 pb-1 text-xs text-muted">Your invites</p>
              <ul className="max-h-72 overflow-y-auto">
                {invites!.map((i) => (
                  <li key={i.id}>
                    <Link role="menuitem" href={`/dashboard/invites/${i.id}${tab}`} aria-current={i.id === id ? 'page' : undefined}
                      className="flex items-center gap-2.5 px-4 py-2 hover:bg-cream">
                      <span aria-hidden="true">{OCCASION_EMOJI[i.occasion]}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-ink">{namesOf(i.partner1, i.partner2)}</span>
                        <span className="block text-xs text-muted">{OCCASION_INFO[i.occasion].title}</span>
                      </span>
                      {i.id === id && <Check className="h-4 w-4 flex-none text-maroon" />}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link role="menuitem" href="/dashboard?new=1" className="flex items-center gap-2.5 border-t border-line px-4 py-2.5 font-semibold text-maroon hover:bg-cream"><Plus className="h-4 w-4" /> New invite</Link>
            </div>
          )}
        </div>
        <div className="flex flex-none items-center gap-1">
          <Link href="/dashboard?all=1" aria-label="All invites" className="btn btn-ghost btn-sm gap-1.5 px-2"><Mails className="h-4 w-4" /><span className="hidden sm:inline">All invites</span></Link>
          <Link href="/dashboard?new=1" className="btn btn-outline btn-sm gap-1.5 px-2.5"><Plus className="h-4 w-4" /> New invite</Link>
        </div>
      </div>
    </div>
  );
}

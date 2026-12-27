'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, Home, LayoutGrid, LogOut, Mails, Plus } from 'lucide-react';
import { api, queryKeys } from '@/lib/api-client';

/** The account menu (top right): all invites, a new invite, designs, the home page, log out. */
export function UserMenu() {
  const router = useRouter();
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const logout = useMutation({
    mutationFn: api.logout,
    onSuccess: () => {
      router.replace('/login');
      // Safe now: the "me" query below is disabled, so clearing the cache
      // doesn't trigger a refetch (which would 401, the cookie being gone).
      qc.clear();
    },
  });
  const { data: user } = useQuery({ queryKey: queryKeys.me, queryFn: api.me, enabled: logout.isIdle });

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!open) return;
    const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', away);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', away); document.removeEventListener('keydown', esc); };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button type="button" className="btn btn-ghost btn-sm gap-2 px-1.5 sm:px-2" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {user?.avatarUrl ? (
          // Google profile photo; plain <img> avoids configuring remote image domains.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={user.avatarUrl} alt="" width={32} height={32} referrerPolicy="no-referrer" className="h-8 w-8 rounded-full object-cover" />
        ) : (
          <span className="grid h-8 w-8 place-items-center rounded-full bg-cream-2 font-semibold text-maroon">{user?.name.charAt(0).toUpperCase() ?? ''}</span>
        )}
        <span className="hidden max-w-40 truncate text-sm font-normal text-muted md:inline lg:hidden xl:inline">{user?.name}</span>
        <ChevronDown className="h-4 w-4 text-muted" />
        <span className="sr-only">Account menu</span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-40 mt-2 w-56 overflow-hidden rounded-2xl border border-line bg-white py-1 shadow-lg">
          {user && <p className="truncate border-b border-line px-4 py-2.5 text-sm text-muted">{user.email}</p>}
          <Link role="menuitem" href="/dashboard?all=1" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-cream" onClick={() => setOpen(false)}><Mails className="h-4 w-4" /> All invites</Link>
          <Link role="menuitem" href="/dashboard?new=1" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-cream" onClick={() => setOpen(false)}><Plus className="h-4 w-4" /> New invite</Link>
          <Link role="menuitem" href="/templates" data-tour="nav-designs" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-cream" onClick={() => setOpen(false)}><LayoutGrid className="h-4 w-4" /> Designs</Link>
          <Link role="menuitem" href="/" className="flex items-center gap-2.5 px-4 py-2.5 text-sm hover:bg-cream" onClick={() => setOpen(false)}><Home className="h-4 w-4" /> Nimantran home</Link>
          <button role="menuitem" type="button" className="flex w-full items-center gap-2.5 border-t border-line px-4 py-2.5 text-left text-sm hover:bg-cream" disabled={logout.isPending} onClick={() => logout.mutate()}>
            <LogOut className="h-4 w-4" /> Log out
          </button>
        </div>
      )}
    </div>
  );
}

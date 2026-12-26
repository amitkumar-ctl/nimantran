'use client';

import Link from 'next/link';
import { useLoggedInHint } from '@/components/marketing/HeaderAuth';
import { getTemplate } from '@/lib/themes';

/**
 * Logged in → straight to the create form with this design picked.
 * Logged out → sign up first, then the same place. (Server HTML always has
 * the sign-up link, so the page stays static and crawlable.)
 */
export function UseDesignLink({ id, className, children }: { id: string; className?: string; children: React.ReactNode }) {
  const loggedIn = useLoggedInHint();
  // A design made for an occasion (Griha Pravesh) starts that occasion's invite.
  const occasion = getTemplate(id).occasion;
  const target = `/dashboard?template=${id}${occasion ? `&occasion=${occasion}` : ''}`;
  return <Link href={loggedIn ? target : `/signup?next=${encodeURIComponent(target)}`} className={className}>{children}</Link>;
}

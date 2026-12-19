import type { Metadata } from 'next';
import { OpenForInvite } from '@/components/dashboard/OpenForInvite';

export const metadata: Metadata = { title: 'Guests' };

// "Guests" in the menu: opens it for the account's invite.
export default function Page() {
  return <OpenForInvite section="guests" />;
}

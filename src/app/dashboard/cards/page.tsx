import type { Metadata } from 'next';
import { OpenForInvite } from '@/components/dashboard/OpenForInvite';

export const metadata: Metadata = { title: 'Family cards' };

// "Family cards" in the menu: opens them for the account's invite.
export default function Page() {
  return <OpenForInvite section="cards" />;
}

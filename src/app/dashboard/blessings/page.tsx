import type { Metadata } from 'next';
import { OpenForInvite } from '@/components/dashboard/OpenForInvite';

export const metadata: Metadata = { title: 'Blessings book' };

// "Blessings" in the top menu: opens the blessings book of the account's invite.
export default function BlessingsHome() {
  return <OpenForInvite section="blessings" />;
}

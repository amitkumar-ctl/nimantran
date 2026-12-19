import type { Metadata } from 'next';
import { OpenForInvite } from '@/components/dashboard/OpenForInvite';

export const metadata: Metadata = { title: 'Share your invite' };

// "Share" in the menu: opens it for the account's invite.
export default function Page() {
  return <OpenForInvite section="share" />;
}

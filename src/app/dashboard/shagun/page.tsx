import type { Metadata } from 'next';
import { OpenForInvite } from '@/components/dashboard/OpenForInvite';

export const metadata: Metadata = { title: 'Shagun register' };

// "Shagun register" in the top menu: opens the register of the account's invite.
export default function ShagunHome() {
  return <OpenForInvite section="shagun" />;
}

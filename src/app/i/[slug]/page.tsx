import type { Metadata } from 'next';
import { InvitePageBody, inviteMetadata } from './render';

type Props = PageProps<'/i/[slug]'>;

// Render each invite on the server per request (from the cached lookup) instead
// of streaming into a static shell, so missing invites get a real 404 status
// and WhatsApp/Google always receive the finished HTML in one response.
export const instant = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return inviteMetadata((await params).slug);
}

export default async function InvitePage({ params }: Props) {
  return <InvitePageBody slug={(await params).slug} />;
}

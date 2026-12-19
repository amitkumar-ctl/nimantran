import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HelperEntry } from './HelperEntry';

export const metadata: Metadata = {
  title: 'Add wedding gifts',
  robots: { index: false, follow: false },
  referrer: 'no-referrer', // the link itself is the key
};

// A family member's page for adding envelopes and gifts at the wedding.
export default function GiftHelperPage({ params }: PageProps<'/gifts/[key]'>) {
  return (
    <Suspense fallback={<main className="min-h-dvh bg-cream" />}>
      {params.then(({ key }) => <HelperEntry linkKey={key} />)}
    </Suspense>
  );
}

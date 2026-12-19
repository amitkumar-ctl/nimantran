import type { Metadata } from 'next';
import { Suspense } from 'react';
import { BlessingsBook } from './BlessingsBook';

export const metadata: Metadata = { title: 'Blessings book' };

export default function BlessingsPage({ params }: PageProps<'/dashboard/invites/[id]/blessings'>) {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>}>
      {params.then(({ id }) => <BlessingsBook id={id} />)}
    </Suspense>
  );
}

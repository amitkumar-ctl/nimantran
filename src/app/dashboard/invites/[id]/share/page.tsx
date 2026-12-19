import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShareHub } from './ShareHub';

export const metadata: Metadata = { title: 'Share your invite' };

export default function SharePage({ params }: PageProps<'/dashboard/invites/[id]/share'>) {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>}>
      {params.then(({ id }) => <ShareHub id={id} />)}
    </Suspense>
  );
}

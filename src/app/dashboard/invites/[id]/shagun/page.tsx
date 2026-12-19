import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShagunBook } from './ShagunBook';

export const metadata: Metadata = { title: 'Shagun register' };

export default function ShagunPage({ params }: PageProps<'/dashboard/invites/[id]/shagun'>) {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>}>
      {params.then(({ id }) => <ShagunBook id={id} />)}
    </Suspense>
  );
}

import { Suspense } from 'react';
import { InviteOverview } from './InviteOverview';

/** My invite: a preview of the invite as guests see it, with Edit (→ /edit), Share and status. */
export default function InvitePage({ params }: PageProps<'/dashboard/invites/[id]'>) {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>}>
      {params.then(({ id }) => <InviteOverview id={id} />)}
    </Suspense>
  );
}

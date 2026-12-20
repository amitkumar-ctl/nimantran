import { Suspense } from 'react';
import { InviteEditor } from './InviteEditor';

/** The invite editor. My invite (/dashboard/invites/<id>) shows the preview first, with an Edit button to here. */
export default function EditInvitePage({ params }: PageProps<'/dashboard/invites/[id]/edit'>) {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>}>
      {params.then(({ id }) => <InviteEditor id={id} />)}
    </Suspense>
  );
}
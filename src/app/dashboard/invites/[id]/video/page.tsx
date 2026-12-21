import { Suspense } from 'react';
import { VideoStudio } from './VideoStudio';

/** Video invite: photos, music, preview and an MP4 for WhatsApp. */
export default function VideoPage({ params }: PageProps<'/dashboard/invites/[id]/video'>) {
  return (
    <Suspense fallback={<div className="container-page py-10"><div className="card h-96 animate-pulse" /></div>}>
      {params.then(({ id }) => <VideoStudio id={id} />)}
    </Suspense>
  );
}

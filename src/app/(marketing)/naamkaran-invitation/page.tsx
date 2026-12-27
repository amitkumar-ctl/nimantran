import type { Metadata } from 'next';
import { FeaturePage } from '@/components/features/FeaturePage';
import { EnvelopeDemo } from '@/components/features/EnvelopeDemo';
import { VideoDemo } from '@/components/features/VideoDemo';
import { FEATURES } from '@/lib/features';
import { ogImage } from '@/config/site';

const f = FEATURES['naamkaran-invitation'];
export const metadata: Metadata = {
  title: f.title, description: f.description,
  alternates: { canonical: '/naamkaran-invitation' },
  openGraph: { title: f.title, description: f.description, url: '/naamkaran-invitation', images: [ogImage] },
};

export default function Page() {
  // Both ways guests receive it: the envelope with the cradle seal, and the video for WhatsApp.
  return (
    <FeaturePage slug="naamkaran-invitation" demo={
      <div className="flex flex-wrap justify-center gap-5 [&_figure]:!w-[220px] [&_figure>div:first-child]:!h-[377px]">
        <EnvelopeDemo theme="s-palna-hindu-aasmaan" occasion="naamkaran" />
        <VideoDemo theme="s-katori-bengali-lal" occasion="naamkaran" />
      </div>
    } />
  );
}

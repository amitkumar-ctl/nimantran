import type { Metadata } from 'next';
import { FeaturePage } from '@/components/features/FeaturePage';
import { EnvelopeDemo } from '@/components/features/EnvelopeDemo';
import { VideoDemo } from '@/components/features/VideoDemo';
import { FEATURES } from '@/lib/features';
import { ogImage } from '@/config/site';

const f = FEATURES['shradhanjali-invitation'];
export const metadata: Metadata = {
  title: f.title, description: f.description,
  alternates: { canonical: '/shradhanjali-invitation' },
  openGraph: { title: f.title, description: f.description, url: '/shradhanjali-invitation', images: [ogImage] },
};

export default function Page() {
  // Both ways guests receive it: the invite itself, and the video for WhatsApp.
  return (
    <FeaturePage slug="shradhanjali-invitation" demo={
      <div className="flex flex-wrap justify-center gap-5 [&_figure]:!w-[220px] [&_figure>div:first-child]:!h-[377px]">
        <EnvelopeDemo theme="s-pushpanjali-hindu-shwet" occasion="shradhanjali" />
        <VideoDemo theme="s-jyoti-hindu-raat" occasion="shradhanjali" />
      </div>
    } />
  );
}

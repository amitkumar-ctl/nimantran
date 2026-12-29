import type { Metadata } from 'next';
import { FeaturePage } from '@/components/features/FeaturePage';
import { EnvelopeDemo } from '@/components/features/EnvelopeDemo';
import { VideoDemo } from '@/components/features/VideoDemo';
import { FEATURES } from '@/lib/features';
import { ogImage } from '@/config/site';

const f = FEATURES['godh-bharai-invitation'];
export const metadata: Metadata = {
  title: f.title, description: f.description,
  alternates: { canonical: '/godh-bharai-invitation' },
  openGraph: { title: f.title, description: f.description, url: '/godh-bharai-invitation', images: [ogImage] },
};

export default function Page() {
  // Both ways guests receive it: the envelope with the bangles seal, and the animated video for WhatsApp.
  return (
    <FeaturePage slug="godh-bharai-invitation" demo={
      <div className="flex flex-wrap justify-center gap-5 [&_figure]:!w-[220px] [&_figure>div:first-child]:!h-[377px]">
        <EnvelopeDemo theme="s-kanchi-tamil-maroon" occasion="godh-bharai" />
        <VideoDemo theme="s-dulaar-hindu-maroon" occasion="godh-bharai" />
      </div>
    } />
  );
}

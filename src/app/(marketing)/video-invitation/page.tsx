import type { Metadata } from 'next';
import { FeaturePage } from '@/components/features/FeaturePage';
import { VideoDemo } from '@/components/features/VideoDemo';
import { FEATURES } from '@/lib/features';
import { ogImage } from '@/config/site';

const f = FEATURES['video-invitation'];
export const metadata: Metadata = {
  title: f.title, description: f.description,
  alternates: { canonical: '/video-invitation' },
  openGraph: { title: f.title, description: f.description, url: '/video-invitation', images: [ogImage] },
};

export default function Page() {
  return <FeaturePage slug="video-invitation" demo={<VideoDemo />} />;
}

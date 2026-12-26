import type { Metadata } from 'next';
import { FeaturePage } from '@/components/features/FeaturePage';
import { EnvelopeDemo } from '@/components/features/EnvelopeDemo';
import { FEATURES } from '@/lib/features';
import { ogImage } from '@/config/site';

const f = FEATURES['animated-wedding-invitation'];
export const metadata: Metadata = {
  title: f.title, description: f.description,
  alternates: { canonical: '/animated-wedding-invitation' },
  openGraph: { title: f.title, description: f.description, url: '/animated-wedding-invitation', images: [ogImage] },
};

export default function Page() {
  return <FeaturePage slug="animated-wedding-invitation" demo={<EnvelopeDemo />} />;
}

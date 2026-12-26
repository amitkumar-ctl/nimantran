import type { Metadata } from 'next';
import { FeaturePage } from '@/components/features/FeaturePage';
import { BlessingsExample } from '@/components/features/ExampleDemos';
import { FEATURES } from '@/lib/features';
import { ogImage } from '@/config/site';

const f = FEATURES['wedding-blessings'];
export const metadata: Metadata = {
  title: f.title, description: f.description,
  alternates: { canonical: '/wedding-blessings' },
  openGraph: { title: f.title, description: f.description, url: '/wedding-blessings', images: [ogImage] },
};

export default function Page() {
  return <FeaturePage slug="wedding-blessings" demo={<BlessingsExample />} />;
}

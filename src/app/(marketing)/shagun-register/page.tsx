import type { Metadata } from 'next';
import { FeaturePage } from '@/components/features/FeaturePage';
import { ShagunExample } from '@/components/features/ExampleDemos';
import { FEATURES } from '@/lib/features';
import { ogImage } from '@/config/site';

const f = FEATURES['shagun-register'];
export const metadata: Metadata = {
  title: f.title, description: f.description,
  alternates: { canonical: '/shagun-register' },
  openGraph: { title: f.title, description: f.description, url: '/shagun-register', images: [ogImage] },
};

export default function Page() {
  return <FeaturePage slug="shagun-register" demo={<ShagunExample />} />;
}

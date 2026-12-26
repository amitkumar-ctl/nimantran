import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome';
import { LaunchBanner } from '@/components/marketing/LaunchBanner';
import { launchFreeUntil, offerEndLabel } from '@/lib/payments/config';

export default function MarketingLayout({ children }: LayoutProps<'/'>) {
  // These pages are built ahead, so the browser decides whether the offer is still on.
  const end = launchFreeUntil();
  return (
    <>
      {end && <LaunchBanner until={end.toISOString()} label={offerEndLabel()} />}
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}

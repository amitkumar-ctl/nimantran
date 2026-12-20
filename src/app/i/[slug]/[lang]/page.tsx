import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLangCode } from '@/lib/templates/languages';
import { InvitePageBody, inviteMetadata } from '../render';

/*
 * The invite with guest words in one language: /i/aarav-weds-meera/ta.
 * Couples send these from the Share page and Family cards to guests who read
 * another language. ?to=Family works here too.
 */
type Props = PageProps<'/i/[slug]/[lang]'>;

export const instant = false; // as /i/[slug]: real 404s, finished HTML for link previews

async function langOf(params: Props['params']) {
  const { slug, lang } = await params;
  if (!isLangCode(lang)) notFound();
  return { slug, lang };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lang } = await langOf(params);
  return inviteMetadata(slug, lang);
}

export default async function InviteInLanguage({ params }: Props) {
  const { slug, lang } = await langOf(params);
  return <InvitePageBody slug={slug} lang={lang} />;
}

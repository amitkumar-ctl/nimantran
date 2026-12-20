'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { LangCode, Tradition } from '@/lib/templates/languages';
import { guestText, type GuestText } from './index';

const Ctx = createContext<{ lang: LangCode; tradition: Tradition }>({ lang: 'en', tradition: 'hindu' });

/** Gives client components on an invite its language and tradition. */
export function GuestTextProvider({ lang, tradition, children }: { lang: LangCode; tradition: Tradition; children: ReactNode }) {
  return <Ctx.Provider value={{ lang, tradition }}>{children}</Ctx.Provider>;
}

/** The guest-facing words for the invite this component is on. */
export function useGuestText(): GuestText {
  const { lang, tradition } = useContext(Ctx);
  return guestText(lang, tradition);
}

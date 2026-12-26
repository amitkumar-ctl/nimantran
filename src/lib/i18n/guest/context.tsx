'use client';

import { createContext, useContext, type ReactNode } from 'react';
import type { LangCode, Tradition } from '@/lib/templates/languages';
import type { Occasion } from '@/lib/occasions';
import { guestText, type GuestText } from './index';

const Ctx = createContext<{ lang: LangCode; tradition: Tradition; occasion: Occasion }>({ lang: 'en', tradition: 'hindu', occasion: 'wedding' });

/** Gives client components on an invite its language, tradition and occasion. */
export function GuestTextProvider({ lang, tradition, occasion = 'wedding', children }: { lang: LangCode; tradition: Tradition; occasion?: Occasion; children: ReactNode }) {
  return <Ctx.Provider value={{ lang, tradition, occasion }}>{children}</Ctx.Provider>;
}

/** The guest-facing words for the invite this component is on. */
export function useGuestText(): GuestText {
  const { lang, tradition, occasion } = useContext(Ctx);
  return guestText(lang, tradition, occasion);
}

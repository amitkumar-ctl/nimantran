// Shared words and formatting for shagun and the Wedding Gifts Diary.
import type { ShagunData } from './types';

export type GiftMethod = ShagunData['method'];

export const METHOD_LABEL: Record<GiftMethod, string> = { cash: 'Cash', upi: 'UPI', gold: 'Gold', silver: 'Silver', gift: 'Gift', other: 'Other' };

/** ₹1,100 in Indian digit grouping. */
export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

/** "₹2,100", or for a gift without a value its description ("Silver glass set"). */
export const giftText = (g: { amount: number; method: GiftMethod; note: string }) =>
  g.amount > 0 ? inr(g.amount) : g.note || METHOD_LABEL[g.method];

/** Quick-amount buttons used at weddings (the customary +1 amounts). */
export const QUICK_AMOUNTS = [501, 1100, 2100, 5100, 11000] as const;

/** Gifts in kind: the ₹ amount is optional. */
export const isItemMethod = (m: GiftMethod) => m === 'gift' || m === 'gold' || m === 'silver';

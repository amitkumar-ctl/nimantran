import 'server-only';
import { cacheLife } from 'next/cache';
import { connectDB } from './db';
import { Invite } from './models/Invite';
import { Rsvp } from './models/Rsvp';

/** Below these, the home page shows no numbers (small numbers don't reassure anyone). */
export const SHOW_COUPLES_FROM = 20;
export const SHOW_REPLIES_FROM = 200;

/**
 * Real numbers for the home page: couples who published their invite, and
 * the guests who replied. Counted at most once an hour. null if the
 * database can't be reached quickly.
 */
export async function siteStats(): Promise<{ couples: number; replies: number } | null> {
  'use cache';
  cacheLife('hours');
  // Never hold up the home page: if the database is slow, show no numbers this time.
  const timeout = new Promise<null>((resolve) => setTimeout(() => resolve(null), 2500));
  const count = (async () => {
    await connectDB();
    const [couples, replies] = await Promise.all([Invite.countDocuments({ published: true }).maxTimeMS(2000), Rsvp.countDocuments({}).maxTimeMS(2000)]);
    return { couples, replies };
  })().catch(() => null);
  return Promise.race([count, timeout]);
}

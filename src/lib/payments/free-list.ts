import 'server-only';
import { revalidateTag } from 'next/cache';
import { inviteTag } from '@/lib/invites';
import { Invite } from '@/lib/models/Invite';
import { Payment } from '@/lib/models/Payment';
import { User } from '@/lib/models/User';
import { canShare } from './config';

/*
 * Free for chosen people: every invite of an account whose email is in
 * FREE_EMAILS gets the Complete package, free. Set it in Vercel as emails
 * separated by commas, spaces or new lines:
 *   FREE_EMAILS=amit@gmail.com, nikita@gmail.com
 *
 * It's applied whenever the person opens their dashboard or an invite (and to a
 * new invite), so adding an email needs no redeploy of its own. Take an email
 * off and their gifted invites go back to what they paid for (or a draft).
 * Gifted invites are marked `gifted`, so they never pass for paid ones.
 */

/** The emails on the list, lower-cased. */
export function freeEmails(): Set<string> {
  const raw = (process.env.FREE_EMAILS ?? '').replace(/^["']|["']$/g, '');
  return new Set(raw.split(/[\s,;]+/).map((e) => e.trim().toLowerCase()).filter((e) => e.includes('@')));
}

async function refresh(ids: unknown[]) {
  if (!ids.length) return;
  const invites = await Invite.find({ _id: { $in: ids } }, { slug: 1, customSlug: 1 }).lean();
  for (const inv of invites) {
    revalidateTag(inviteTag(inv.slug), { expire: 0 });
    if (inv.customSlug) revalidateTag(inviteTag(inv.customSlug), { expire: 0 });
  }
}

/**
 * Bring this account's invites in line with the list: give Complete to every
 * invite of a listed account, and take a gift back from an account that's no
 * longer listed. Cheap when nothing changes (one user read, one indexed query).
 */
export async function syncFreeList(userId: string) {
  const list = freeEmails();
  const user = await User.findById(userId, { email: 1 }).lean();
  const listed = !!user?.email && list.has(user.email.toLowerCase());

  if (listed) {
    const todo = await Invite.find({ owner: userId, tier: { $lt: 3 } }, { _id: 1 }).lean();
    if (!todo.length) return;
    await Invite.updateMany({ _id: { $in: todo.map((i) => i._id) } }, { $set: { tier: 3, premium: true, gifted: true } });
    return refresh(todo.map((i) => i._id));
  }

  // No longer listed: each gifted invite goes back to the highest package it paid for, or to none.
  const gifted = await Invite.find({ owner: userId, gifted: true }, { _id: 1, createdAt: 1, occasion: 1 }).lean();
  for (const inv of gifted) {
    const paid = await Payment.find({ invite: inv._id, status: 'paid' }, { tier: 1 }).lean();
    const tier = paid.length ? Math.max(...paid.map((p) => p.tier ?? 3)) : 0;
    // Without a package it goes back to a draft, unless it could go live anyway (made before payments, or a prayer meeting).
    const stillLive = tier > 0 || canShare({ premium: false, tier: 0, createdAt: inv.createdAt, occasion: inv.occasion });
    await Invite.updateOne({ _id: inv._id }, { $set: { tier, premium: tier > 0, gifted: false, ...(stillLive ? {} : { published: false }) } });
  }
  await refresh(gifted.map((i) => i._id));
}

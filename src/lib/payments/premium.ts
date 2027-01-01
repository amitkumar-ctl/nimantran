import 'server-only';
import { revalidateTag } from 'next/cache';
import { Invite } from '@/lib/models/Invite';
import { Payment } from '@/lib/models/Payment';
import { inviteTag } from '@/lib/invites';
import { canShare } from './config';

async function refreshPublic(inviteId: unknown) {
  const inv = await Invite.findById(inviteId, { slug: 1, customSlug: 1 }).lean();
  if (!inv) return;
  revalidateTag(inviteTag(inv.slug), { expire: 0 });
  if (inv.customSlug) revalidateTag(inviteTag(inv.customSlug), { expire: 0 });
}

/**
 * Mark an order paid and give its invite the package bought. Safe to call twice (the
 * browser and the webhook usually both report the same payment).
 */
export async function markPaid(orderId: string, paymentId: string, method = '') {
  const pay = await Payment.findOneAndUpdate(
    { orderId, status: 'created' },
    { $set: { status: 'paid', paymentId, method, paidAt: new Date() } },
    { returnDocument: 'after' },
  );
  if (!pay) return Payment.findOne({ orderId }); // already paid (or refunded): nothing to do
  // The package goes up to what was bought, never down (two orders can finish in either order).
  await Invite.updateOne({ _id: pay.invite }, { $set: { premium: true, premiumAt: new Date() }, $max: { tier: pay.tier ?? 3 } });
  await refreshPublic(pay.invite);
  return pay;
}

/**
 * Razorpay reported a refund. A full refund takes that package away: back to
 * the one before it, or, with nothing left paid, to a draft only the family can see.
 */
export async function markRefunded(paymentId: string, refundedAmount: number) {
  const pay = await Payment.findOne({ paymentId, status: 'paid' });
  if (!pay) return null;
  pay.refundedAmount = Math.max(pay.refundedAmount ?? 0, refundedAmount);
  if (pay.refundedAmount < pay.amount) {
    await pay.save(); // partial refund: Premium stays
    return pay;
  }
  pay.status = 'refunded';
  pay.refundedAt = new Date();
  await pay.save();
  const stillPaid = await Payment.find({ invite: pay.invite, status: 'paid' }, { tier: 1 }).lean();
  if (stillPaid.length) {
    // Refunding an upgrade takes the invite back to the highest package still paid for.
    const tier = Math.max(...stillPaid.map((p) => p.tier ?? 3));
    await Invite.updateOne({ _id: pay.invite }, { $set: { tier } });
    await refreshPublic(pay.invite);
  } else {
    // Back to a free preview: it can't stay published unless it predates the paywall.
    const inv = await Invite.findById(pay.invite, { createdAt: 1, occasion: 1 }).lean();
    const keepLive = !!inv && canShare({ premium: false, tier: 0, createdAt: inv.createdAt, occasion: inv.occasion });
    await Invite.updateOne({ _id: pay.invite }, { $set: { premium: false, tier: 0, ...(keepLive ? {} : { published: false }) } });
    await refreshPublic(pay.invite);
  }
  return pay;
}

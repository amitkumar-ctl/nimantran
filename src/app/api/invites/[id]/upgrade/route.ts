import { z } from 'zod';
import { namesOf, occasionOf } from '@/lib/occasions';
import { error, json, parseBody, requireUser, validId } from '@/lib/api-helpers';
import { Invite } from '@/lib/models/Invite';
import { Payment } from '@/lib/models/Payment';
import { User } from '@/lib/models/User';
import { inviteLevel, paymentsEnabled, razorpayConfig } from '@/lib/payments/config';
import { PACKAGES, priceGroup, REPEAT_DISCOUNT, tierPrice, TIERS, upgradeCost, type Tier, type UpgradeQuote } from '@/lib/payments/plan';
import { createOrder, RazorpayError } from '@/lib/payments/razorpay';
import { site } from '@/config/site';
import { syncFreeList } from '@/lib/payments/free-list';
import type { Types } from 'mongoose';

type Owned = { _id: Types.ObjectId; premium?: boolean; tier?: number; createdAt?: Date; occasion?: string; partner1: string; partner2: string };

async function load(id: string, userId: string) {
  if (!validId(id)) return null;
  await syncFreeList(userId); // a listed account already has Complete: nothing to sell it
  return Invite.findOne({ _id: id, owner: userId }, { premium: 1, tier: 1, createdAt: 1, occasion: 1, partner1: 1, partner2: 1 }).lean<Owned>();
}

/** Not this account's first paid invite: it gets the repeat discount. */
const isRepeat = async (userId: string, inviteId: Types.ObjectId) =>
  !!(await Payment.exists({ user: userId, invite: { $ne: inviteId }, status: 'paid' }));

function quote(invite: Owned, repeat: boolean): UpgradeQuote {
  const occasion = occasionOf(invite), level = inviteLevel(invite), free = priceGroup(occasion) === 'free';
  return {
    level, free, repeat,
    options: free ? [] : TIERS.filter((t) => t > level).map((t) => ({ tier: t, amount: upgradeCost(occasion, level, t, repeat), list: tierPrice(occasion, t) })),
  };
}

// GET /api/invites/:id/upgrade → what each higher package costs this invite now
// (the difference from the one it has, with the repeat-invite discount).
export async function GET(_req: Request, ctx: RouteContext<'/api/invites/[id]/upgrade'>) {
  if (!paymentsEnabled()) return error('Packages are not available yet.', 404);
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const invite = await load((await ctx.params).id, auth.userId);
  if (!invite) return error('Invite not found', 404);
  return json(quote(invite, await isRepeat(auth.userId, invite._id)));
}

const bodySchema = z.object({ tier: z.union([z.literal(1), z.literal(2), z.literal(3)]) });

// POST /api/invites/:id/upgrade { tier } → a Razorpay order for that package.
// The amount is set here on the server; the browser only opens Checkout with the order id.
export async function POST(req: Request, ctx: RouteContext<'/api/invites/[id]/upgrade'>) {
  if (!paymentsEnabled()) return error('Packages are not available yet.', 404);
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const body = await parseBody(req, bodySchema);
  if ('response' in body) return body.response;
  const invite = await load((await ctx.params).id, auth.userId);
  if (!invite) return error('Invite not found', 404);

  const tier = body.data.tier as Tier, repeat = await isRepeat(auth.userId, invite._id);
  const q = quote(invite, repeat), option = q.options.find((o) => o.tier === tier);
  if (q.free) return error('A prayer meeting invite is free. There is nothing to pay.', 409);
  if (!option) return error(q.level >= tier ? `This invite already has ${PACKAGES[q.level as Tier].name}.` : 'That package is not available.', 409);

  const amount = option.amount;
  try {
    const order = await createOrder({
      amount,
      receipt: `inv_${invite._id.toString()}_${Date.now().toString(36)}`.slice(0, 40),
      notes: { invite: invite._id.toString(), user: auth.userId, product: `tier${tier}`, from: String(q.level) },
    });
    if (order.amount !== amount) throw new RazorpayError('Razorpay returned a different amount.');
    await Payment.create({ user: auth.userId, invite: invite._id, orderId: order.id, amount, tier, fromTier: q.level, discount: repeat ? REPEAT_DISCOUNT : 0 });
    const user = await User.findById(auth.userId, { name: 1, email: 1 }).lean();
    return json({
      keyId: razorpayConfig().keyId,
      orderId: order.id,
      amount,
      currency: 'INR',
      name: site.name,
      description: `${PACKAGES[tier].name}${q.level ? ' upgrade' : ''} for ${namesOf(invite.partner1, invite.partner2)}`,
      prefill: { name: user?.name ?? '', email: user?.email ?? '' },
    }, 201);
  } catch (e) {
    if (e instanceof RazorpayError) return error(e.message, e.status);
    throw e;
  }
}

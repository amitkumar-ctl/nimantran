import 'server-only';
import { connectDB } from './db';
import { Invite } from './models/Invite';
import { inviteFeatures } from './payments/config';

const KEY = /^[A-Za-z0-9_-]{16}$/;

/** The invite behind a helper link, if the link is on (and the invite still has Premium). */
export async function inviteForHelperKey(key: string) {
  if (!KEY.test(key)) return null;
  await connectDB();
  const invite = await Invite.findOne({ giftsHelperKey: key }, { _id: 1, partner1: 1, partner2: 1, weddingDate: 1, premium: 1, tier: 1, occasion: 1, createdAt: 1 }).lean();
  return invite && inviteFeatures(invite).shagun ? invite : null;
}

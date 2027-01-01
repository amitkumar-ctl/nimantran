import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/*
 * One Razorpay order for one invite's package (or an upgrade to a higher one). Created when the
 * couple taps "Upgrade", marked paid after the signature (or webhook) checks
 * out, marked refunded when Razorpay reports a refund.
 */
const paymentSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    invite: { type: Schema.Types.ObjectId, ref: 'Invite', required: true, index: true },
    orderId: { type: String, required: true, unique: true },
    paymentId: { type: String, default: '' },
    amount: { type: Number, required: true }, // paise
    tier: { type: Number, default: 3 }, // the package bought (old Premium orders count as Complete)
    fromTier: { type: Number, default: 0 }, // the package it upgrades from (0 = none)
    discount: { type: Number, default: 0 }, // repeat-invite discount in percent
    currency: { type: String, default: 'INR' },
    status: { type: String, enum: ['created', 'paid', 'refunded'], default: 'created' },
    method: { type: String, default: '' },
    paidAt: { type: Date, default: null },
    refundedAt: { type: Date, default: null },
    refundedAmount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export type PaymentDoc = InferSchemaType<typeof paymentSchema>;
export const Payment: Model<PaymentDoc> = models.Payment ?? model<PaymentDoc>('Payment', paymentSchema);

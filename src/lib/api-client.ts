import type { BlessingData } from './blessings-shared';
import type { InviteData, InviteSummary, PersonalInviteData, RsvpData, SessionUser, ShagunData, PhotoCrop } from './types';
import type { InviteContent, PersonalEntry, Theme } from './validation';
import type { PlanInfo, UpgradeQuote } from './payments/plan';

/** Razorpay order details for Checkout (from POST /api/invites/:id/upgrade). */
export type UpgradeOrder = { keyId: string; orderId: string; amount: number; currency: string; name: string; description: string; prefill: { name: string; email: string } };
export type CheckoutSuccess = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };

// Typed browser-side API calls + TanStack Query keys, in one place.

export class ApiError extends Error {
  constructor(message: string, public status: number, public fields?: Record<string, string>) {
    super(message);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined' && !url.startsWith('/api/auth/')) {
      // Session expired mid-use: a full reload to login also clears client state.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
    }
    throw new ApiError(body.message ?? 'Something went wrong', res.status, body.fields);
  }
  return body as T;
}

export type ShagunInput = { name: string; amount: number; method: ShagunData['method']; note: string; rsvpId?: string | null; confirmed?: boolean };

export const queryKeys = {
  me: ['me'] as const,
  invites: ['invites'] as const,
  invite: (id: string) => ['invites', id] as const,
  rsvps: (id: string) => ['invites', id, 'rsvps'] as const,
  shagun: (id: string) => ['invites', id, 'shagun'] as const,
  giftHelpers: (id: string) => ['invites', id, 'gift-helpers'] as const,
  blessings: (id: string) => ['invites', id, 'blessings'] as const,
  personal: (id: string) => ['invites', id, 'personal'] as const,
  plan: ['plan'] as const,
};

export const api = {
  signup: (data: { name: string; email: string; password: string }) =>
    request<{ user: SessionUser }>('/api/auth/signup', { method: 'POST', body: JSON.stringify(data) }),
  login: (data: { email: string; password: string }) =>
    request<{ user: SessionUser }>('/api/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  google: (credential: string) =>
    request<{ user: SessionUser }>('/api/auth/google', { method: 'POST', body: JSON.stringify({ credential }) }),
  forgotPassword: (email: string) => request<{ ok: true }>('/api/auth/forgot', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (data: { token: string; password: string }) =>
    request<{ user: SessionUser }>('/api/auth/reset', { method: 'POST', body: JSON.stringify(data) }),
  logout: () => request<{ ok: true }>('/api/auth/logout', { method: 'POST' }),
  /** The signed-in user, or null when signed out. */
  me: () => request<{ user: SessionUser | null }>('/api/auth/me').then((r) => r.user),

  listInvites: () => request<{ invites: InviteSummary[] }>('/api/invites').then((r) => r.invites),
  createInvite: (data: { partner1: string; partner2: string; weddingDate: string; theme: Theme }) =>
    request<{ invite: InviteData }>('/api/invites', { method: 'POST', body: JSON.stringify(data) }).then((r) => r.invite),
  getInvite: (id: string) => request<{ invite: InviteData }>(`/api/invites/${id}`).then((r) => r.invite),
  updateInvite: (id: string, data: Partial<InviteContent> & { published?: boolean }) =>
    request<{ invite: InviteData }>(`/api/invites/${id}`, { method: 'PATCH', body: JSON.stringify(data) }).then((r) => r.invite),
  deleteInvite: (id: string) => request<{ ok: true }>(`/api/invites/${id}`, { method: 'DELETE' }),
  /** A photo (already resized on the phone): the couple's for the video, or the invite's own (cover). */
  uploadPhoto: async (id: string, which: 'bride' | 'groom' | 'cover', crop: PhotoCrop, photo?: Blob) => {
    const form = new FormData();
    if (photo) form.append('file', photo, `${which}.jpg`);
    form.append('crop', JSON.stringify(crop));
    const res = await fetch(`/api/invites/${id}/photos/${which}`, { method: 'POST', body: form });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(body.message ?? 'Could not save the photo', res.status);
    return (body as { invite: InviteData }).invite;
  },
  /** The couple's song clip (made on the phone) and its title. */
  uploadSong: async (id: string, clip: Blob, name: string) => {
    const form = new FormData();
    form.append('file', clip, 'song.m4a');
    form.append('name', name);
    const res = await fetch(`/api/invites/${id}/song`, { method: 'POST', body: form });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(body.message ?? 'Could not save the song', res.status);
    return (body as { invite: InviteData }).invite;
  },
  deleteSong: (id: string) => request<{ invite: InviteData }>(`/api/invites/${id}/song`, { method: 'DELETE' }).then((r) => r.invite),
  deletePhoto: (id: string, which: 'bride' | 'groom' | 'cover') =>
    request<{ invite: InviteData }>(`/api/invites/${id}/photos/${which}`, { method: 'DELETE' }).then((r) => r.invite),
  listRsvps: (id: string) => request<{ rsvps: RsvpData[] }>(`/api/invites/${id}/rsvps`).then((r) => r.rsvps),
  listShagun: (id: string) => request<{ entries: ShagunData[] }>(`/api/invites/${id}/shagun`).then((r) => r.entries),
  addShagun: (id: string, data: ShagunInput) =>
    request<{ entry: ShagunData }>(`/api/invites/${id}/shagun`, { method: 'POST', body: JSON.stringify(data) }).then((r) => r.entry),
  updateShagun: (id: string, entryId: string, data: Partial<ShagunInput> & { confirmed?: boolean }) =>
    request<{ entry: ShagunData }>(`/api/invites/${id}/shagun/${entryId}`, { method: 'PATCH', body: JSON.stringify(data) }).then((r) => r.entry),
  listPersonal: (id: string) => request<{ families: PersonalInviteData[] }>(`/api/invites/${id}/personal`).then((r) => r.families),
  addPersonal: (id: string, entries: PersonalEntry[]) =>
    request<{ added: PersonalInviteData[]; skipped: number }>(`/api/invites/${id}/personal`, { method: 'POST', body: JSON.stringify({ entries }) }),
  updatePersonal: (id: string, pid: string, data: { name?: string; phone?: string; lang?: string; sent?: boolean }) =>
    request<{ family: PersonalInviteData }>(`/api/invites/${id}/personal/${pid}`, { method: 'PATCH', body: JSON.stringify(data) }).then((r) => r.family),
  deletePersonal: (id: string, pid: string) => request<{ ok: true }>(`/api/invites/${id}/personal/${pid}`, { method: 'DELETE' }),
  plan: () => request<PlanInfo>('/api/payments/plan'),
  upgradeQuote: (id: string) => request<UpgradeQuote>(`/api/invites/${id}/upgrade`),
  upgrade: (id: string, tier: 1 | 2 | 3) => request<UpgradeOrder>(`/api/invites/${id}/upgrade`, { method: 'POST', body: JSON.stringify({ tier }) }),
  verifyPayment: (data: CheckoutSuccess) =>
    request<{ invite: InviteData | null }>('/api/payments/verify', { method: 'POST', body: JSON.stringify(data) }).then((r) => r.invite),
  toWedding: (id: string, weddingDate: string) =>
    request<{ invite: InviteData }>(`/api/invites/${id}/to-wedding`, { method: 'POST', body: JSON.stringify({ weddingDate }) }).then((r) => r.invite),
  sendReview: (data: { rating: number; text: string; names: string; city: string; mayShow: boolean; inviteId: string }) =>
    request<{ ok: true }>('/api/reviews', { method: 'POST', body: JSON.stringify(data) }),
  setCustomLink: (id: string, customSlug: string) =>
    request<{ invite: InviteData }>(`/api/invites/${id}/custom-link`, { method: 'PUT', body: JSON.stringify({ customSlug }) }).then((r) => r.invite),
  listBlessings: (id: string) => request<{ blessings: BlessingData[] }>(`/api/invites/${id}/blessings`).then((r) => r.blessings),
  updateBlessing: (id: string, bid: string, data: { featured?: boolean; favourite?: boolean; name?: string }) =>
    request<{ blessing: BlessingData }>(`/api/invites/${id}/blessings/${bid}`, { method: 'PATCH', body: JSON.stringify(data) }).then((r) => r.blessing),
  deleteBlessing: (id: string, bid: string) => request<{ ok: true }>(`/api/invites/${id}/blessings/${bid}`, { method: 'DELETE' }),
  giftHelperLink: (id: string) => request<{ key: string | null; allowed: boolean }>(`/api/invites/${id}/gift-helpers`),
  makeGiftHelperLink: (id: string) => request<{ key: string | null; allowed: boolean }>(`/api/invites/${id}/gift-helpers`, { method: 'POST' }),
  stopGiftHelperLink: (id: string) => request<{ key: string | null; allowed: boolean }>(`/api/invites/${id}/gift-helpers`, { method: 'DELETE' }),
  deleteShagun: (id: string, entryId: string) => request<{ ok: true }>(`/api/invites/${id}/shagun/${entryId}`, { method: 'DELETE' }),
};

/** Only allow same-site paths after login ("/dashboard"), never "//evil.com". */
export function safeNext(next: string | null, fallback = '/dashboard') {
  return next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : fallback;
}

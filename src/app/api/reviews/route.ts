import { createHash } from 'node:crypto';
import { error, json, parseBody, requireUser } from '@/lib/api-helpers';
import { reviewSchema } from '@/lib/validation';
import { contactRecipients, emailConfigured, escapeHtml, sendEmail } from '@/lib/email';
import { makeLimiter } from '@/lib/guest-keys';
import { site } from '@/config/site';

const byUser = makeLimiter(3, 60 * 60_000);

// POST /api/reviews: a couple's review → an email to the team, saying whether it may be shown on the site.
export async function POST(req: Request) {
  const auth = await requireUser();
  if ('response' in auth) return auth.response;
  const body = await parseBody(req, reviewSchema);
  if ('response' in body) return body.response;
  const r = body.data;
  if (byUser(auth.userId)) return error('Thank you! We already have your review.', 429);

  const rows: [string, string][] = [
    ['Names', r.names], ['City', r.city || '(not given)'], ['Rating', `${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)} (${r.rating}/5)`],
    ['May show on the website', r.mayShow ? 'YES, with their names and city' : 'NO, private feedback only'],
    ['User', auth.userId], ...(r.inviteId ? [['Invite', r.inviteId] as [string, string]] : []),
  ];
  const subject = `[${site.name}] Review ${r.rating}/5 from ${r.names}${r.mayShow ? ' (may be shown)' : ''}`;
  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${r.text}\n\n${r.mayShow ? 'To show it, add it to src/config/reviews.ts.' : 'Do not show this one publicly.'}`;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;color:#2b1d14">
<table style="border-collapse:collapse;margin-bottom:16px">${rows.map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0;color:#7d6a58">${k}</td><td>${escapeHtml(v)}</td></tr>`).join('')}</table>
<div style="white-space:pre-wrap;border-left:3px solid #c9a24b;padding:8px 14px;background:#fbf5ea">${escapeHtml(r.text)}</div>
<p style="color:#7d6a58;font-size:13px">${r.mayShow ? 'To show it on the home page, add it to src/config/reviews.ts.' : 'Private feedback: do not show this one publicly.'}</p></div>`;

  if (!emailConfigured()) {
    if (process.env.NODE_ENV !== 'production') { console.info('[review] Email not configured; review would be sent:\n' + text); return json({ ok: true, dev: true }); }
    console.error('[review] RESEND_API_KEY / CONTACT_FROM_EMAIL / CONTACT_TO_EMAIL missing');
    return error(`We couldn't send your review right now. Please email it to ${site.supportEmail}.`, 503);
  }
  const sent = await sendEmail({ to: contactRecipients(), subject, text, html, idempotencyKey: createHash('sha256').update(`${auth.userId}|${r.text}`).digest('hex').slice(0, 64) });
  if (!sent.ok) { console.error('[review]', sent.error); return error(`We couldn't send your review. Please try again, or email ${site.supportEmail}.`, 502); }
  return json({ ok: true });
}

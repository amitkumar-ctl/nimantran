import { NextResponse, type NextRequest } from 'next/server';
import { LOGGED_IN_COOKIE, SESSION_COOKIE, verifySessionToken } from '@/lib/auth/token';
import { shortLinkTarget } from '@/lib/short-link';
import { isLangCode } from '@/lib/templates/languages';

// Runs before /dashboard, /login and /signup render.
// - Logged out (or expired session) on /dashboard → send to /login.
// - Logged in on /login or /signup → send to /dashboard (or the ?next page).
// The session is verified here, so an expired cookie can never cause a
// redirect loop; every API route still checks the session itself.
// Also: getnimantran.com/<name> (a Premium short link) → /i/<name>, keeping
// ?to=Family, and /<name>/<lang> → /i/<name>/<lang>. A temporary redirect, so
// renaming the link is never stuck in caches.
export async function proxy(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  if (!pathname.startsWith('/dashboard') && pathname !== '/login' && pathname !== '/signup') {
    const [name, lang, ...rest] = pathname.slice(1).split('/');
    if (rest.length || (lang !== undefined && !isLangCode(lang))) return NextResponse.next();
    const target = await shortLinkTarget(name).catch(() => null);
    if (!target) return NextResponse.next(); // a normal page, or the 404 page
    const url = new URL(lang ? `${target}/${lang}` : target, req.url);
    url.search = req.nextUrl.search;
    return NextResponse.redirect(url, 307);
  }
  const raw = req.cookies.get(SESSION_COOKIE)?.value;
  const userId = await verifySessionToken(raw);
  const isAuthPage = pathname === '/login' || pathname === '/signup';

  if (userId && isAuthPage) {
    const next = searchParams.get('next');
    // "Start designing free" links to /signup: logged in, that means "I want a new invite",
    // so the dashboard can explain the one-invite rule if they already have one.
    const fallback = pathname === '/signup' ? '/dashboard?new=1' : '/dashboard';
    const safe = next && next.startsWith('/') && !next.startsWith('//') && !next.startsWith('/\\') ? next : fallback;
    return NextResponse.redirect(new URL(safe, req.url));
  }

  if (!userId && pathname.startsWith('/dashboard')) {
    const url = new URL('/login', req.url);
    url.searchParams.set('next', pathname + req.nextUrl.search); // keep e.g. ?template=
    const res = NextResponse.redirect(url);
    if (raw) clearSession(res); // expired or tampered: clean up
    return res;
  }

  const res = NextResponse.next();
  if (!userId && (raw || req.cookies.has(LOGGED_IN_COOKIE))) clearSession(res);
  return res;
}

function clearSession(res: NextResponse) {
  res.cookies.delete(SESSION_COOKIE);
  res.cookies.delete(LOGGED_IN_COOKIE);
}

// '/:short' and '/:short/:lang' match one or two path segments ('/i/…' is never a
// short link: 'i' is reserved, so shortLinkTarget finds nothing for it).
export const config = { matcher: ['/dashboard/:path*', '/login', '/signup', '/:short', '/:short/:lang'] };

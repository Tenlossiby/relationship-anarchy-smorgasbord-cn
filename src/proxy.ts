import type { NextRequest } from 'next/server';
import { normalizeRoute } from '@/lib/privateRoutes';

// Only a direct visit to an old bookmark needs this redirect. Return before
// rendering HTML so even preload requests cannot inherit the legacy address.
export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const legacy = new URLSearchParams();
  for (const key of ['categories', 'profiles', 'highlight']) {
    const value = searchParams.get(key);
    if (value !== null) legacy.set(key, value);
  }
  const target = normalizeRoute(pathname + '?' + legacy.toString());
  if (!target || target === pathname) return;
  return new Response(null, {
    status: 307,
    headers: { Location: new URL(target, request.url).href, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
  });
}

export const config = {
  matcher: ['/profiles', '/profiles/:id', '/explore/:id', '/explore/:id/:category', '/compare'],
};

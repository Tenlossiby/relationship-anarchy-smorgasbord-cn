import { expect, it } from 'vitest';
import { detailRoute, exploreRoute, localRoute, normalizeRoute } from '@/lib/privateRoutes';

it.each([
  ['/profiles/abc', detailRoute('abc')],
  ['/profiles/new?categories=one,two', localRoute('/profiles/new', { categories: 'one,two' })],
  ['/profiles/select?categories=one', localRoute('/profiles/select', { categories: 'one' })],
  ['/profiles?highlight=abc', localRoute('/profiles', { highlight: 'abc' })],
  ['/explore/abc?categories=one', exploreRoute('abc', undefined, 'one')],
  ['/explore/abc/one?categories=one,two', exploreRoute('abc', 'one', 'one,two')],
  ['/compare?profiles=abc,xyz', localRoute('/compare', { profiles: 'abc,xyz' })],
])('upgrades stored destination %s without leaking parameters', (old, current) => {
  expect(normalizeRoute(old)).toBe(current);
  expect(normalizeRoute(current)).toBe(current);
  const url = new URL(current, 'https://example.invalid');
  expect(url.search).toBe('');
  expect(url.pathname).not.toMatch(/abc|one|xyz/);
  expect(url.hash).not.toBe('');
});

it('ignores invalid tab destinations and encodes arbitrary local IDs', () => {
  expect(normalizeRoute('//example.invalid')).toBeNull();
  expect(normalizeRoute('/profiles/%ZZ')).toBeNull();
  const url = new URL(detailRoute('id?#&/'), 'https://example.invalid');
  expect(new URLSearchParams(url.hash.slice(1)).get('id')).toBe('id?#&/');
});

it.each(['/profiles/import', '/profiles/new', '/profiles/select'])('preserves static route %s', path => {
  expect(normalizeRoute(path)).toBe(path);
});

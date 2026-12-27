const localPaths = ['/profiles', '/profiles/import', '/profiles/new', '/profiles/select', '/compare', '/detail', '/explore', '/discussion', '/', '/settings'];

// Fragments stay in the browser, including on refresh and link prefetch.
export function localRoute(path: string, values: Record<string, string>) {
  const fragment = new URLSearchParams(values).toString();
  return fragment ? path + '#' + fragment : path;
}

export function detailRoute(id: string) {
  return localRoute('/detail', { id });
}

export function exploreRoute(id: string, category?: string, categories?: string) {
  return localRoute(category ? '/discussion' : '/explore', {
    id,
    ...(category && { category }),
    ...(categories && { categories }),
  });
}

// Old tab destinations must be converted BEFORE rendering a link.
export function normalizeRoute(value: string): string | null {
  const [address, hash] = value.split('#');
  const [path, query] = address.split('?');
  const params = new URLSearchParams(query || hash);
  const segments = path.split('/');
  try {
    if (segments[1] === 'profiles' && segments.length === 3 && !localPaths.includes(path)) {
      return detailRoute(decodeURIComponent(segments[2]));
    }
    if (segments[1] === 'explore' && (segments.length === 3 || segments.length === 4)) {
      return exploreRoute(decodeURIComponent(segments[2]), segments[3] && decodeURIComponent(segments[3]), params.get('categories') || undefined);
    }
  } catch {
    return null;
  }
  if (!localPaths.includes(path)) return null;
  return localRoute(path, Object.fromEntries(params));
}

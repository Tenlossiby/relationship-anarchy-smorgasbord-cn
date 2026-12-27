'use client';

import { useMemo, useSyncExternalStore } from 'react';

function subscribe(update: () => void) {
  window.addEventListener('hashchange', update);
  return () => window.removeEventListener('hashchange', update);
}

export function useLocalParams() {
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => '');
  return useMemo(() => new URLSearchParams(hash.slice(1)), [hash]);
}

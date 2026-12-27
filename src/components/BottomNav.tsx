'use client';

import { normalizeRoute } from '@/lib/privateRoutes';
import { useLocalParams } from '@/hooks/useLocalParams';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { EditionPicker } from './EditionPicker';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

type TabKey = 'explore' | 'profiles' | 'about';

const navItems: { key: TabKey; href: string; label: string }[] = [
  { key: 'explore', href: '/', label: '探索' },
  { key: 'profiles', href: '/profiles', label: '档案' },
  { key: 'about', href: '/settings', label: '关于' },
];

const routeStorageKey = (key: TabKey) => `ra_tab_route_${key}`;
const scrollStorageKey = (path: string) => `ra_tab_scroll_${path}`;

function getTabKey(pathname: string, search = ''): TabKey {
  if (pathname.startsWith('/settings')) return 'about';
  if (
    pathname === '/' ||
    pathname.startsWith('/explore') ||
    pathname === '/discussion' ||
    pathname === '/profiles/select' ||
    (pathname === '/profiles/new' && search.includes('categories='))
  ) return 'explore';
  return 'profiles';
}

export function BottomNav() {
  const pathname = usePathname();
  const fragment = useLocalParams().toString();
  const { t, isTraditional, toggleLocale } = useLanguage();
  const [destinations, setDestinations] = useState<Record<TabKey, string>>({
    explore: '/',
    profiles: '/profiles',
    about: '/settings',
  });

  useEffect(() => {
    const storedDestinations = {} as Record<TabKey, string>;
    for (const item of navItems) {
      storedDestinations[item.key] = normalizeRoute(window.sessionStorage.getItem(routeStorageKey(item.key)) || '') || item.href;
    }

    const currentPath = `${window.location.pathname}${window.location.hash}`;
    const currentKey = getTabKey(window.location.pathname, window.location.hash);
    storedDestinations[currentKey] = currentPath;
    window.sessionStorage.setItem(routeStorageKey(currentKey), currentPath);
    setDestinations(storedDestinations);

    const savedScroll = Number(window.sessionStorage.getItem(scrollStorageKey(currentPath)) || 0);
    if (savedScroll > 0) {
      window.requestAnimationFrame(() => window.scrollTo({ top: savedScroll }));
    }
  }, [pathname, fragment]);

  const currentTab = getTabKey(pathname, fragment);

  const rememberCurrentPosition = () => {
    const currentPath = `${window.location.pathname}${window.location.hash}`;
    const currentKey = getTabKey(window.location.pathname, window.location.hash);
    window.sessionStorage.setItem(routeStorageKey(currentKey), currentPath);
    window.sessionStorage.setItem(scrollStorageKey(currentPath), String(window.scrollY));
  };

  return (
    <div className="app-menu">
      <div className="masthead">
        <Link className="wordmark" href="/">
          <svg width="40" height="40" viewBox="0 0 44 44" aria-hidden fill="currentColor">
            <path d="M21 42C23 24 7 26 5 9m17 32C19 26 37 26 39 9M22 34C19 24 30 17 21 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
            <path d="M6 13C1 11 1 5 2 3c5 2 8 5 4 10Zm16-1C16 9 18 4 21 1c3 3 5 7 1 11Zm16 3c-3-5-1-9 4-11 1 6-1 9-4 11ZM15 23C9 22 9 16 10 12c5 3 7 6 5 11Zm11 3c1-8 4-10 8-11 0 6-3 9-8 11Z" />
            <path opacity=".65" d="M20 22c-4-2-6-6-4-10 4 1 6 6 4 10ZM15 30C8 32 3 27 1 22c7 0 12 4 14 8Zm13 1c2-5 7-8 14-8-2 5-9 9-14 8ZM28 16C26 9 30 6 34 5c1 5-2 9-6 11Z" />
          </svg>
          {t('关系安那其主义自助拼盘')}
        </Link>
        <nav className="tabs" aria-label={t('主导航')}>
          {navItems.map(({ key, label }) => (
            <a
              key={key}
              href={destinations[key]}
              onClick={rememberCurrentPosition}
              aria-current={currentTab === key ? 'page' : undefined}
            >
              <TabIllustration tab={key} />
              <span>{t(label)}</span>
            </a>
          ))}
        </nav>
        <div className="display-tools">
          <button type="button" className="language-switch" onClick={toggleLocale}
            aria-label={isTraditional ? '切換到简体中文' : '切换到繁體中文'}>
            <span className={!isTraditional ? 'current-language' : undefined}>简</span>
            <span aria-hidden>/</span>
            <span className={isTraditional ? 'current-language' : undefined}>繁</span>
          </button>
          <EditionPicker />
        </div>
      </div>
    </div>
  );
}

function TabIllustration({ tab }: { tab: TabKey }) {
  return (
    <svg aria-hidden width="24" height="24" viewBox="0 0 32 32" fill="none"
      stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.9">
      {tab === 'explore' && <>
        <path d="M27 14C28 25 16 32 8 25C-1 17 6 2 18 5" />
        <path d="M10 24Q14 14 24 9" />
        <path d="M14 17C12 10 21 6 28 4C28 11 24 20 16 18M11 21Q5 17 10 11Q14 15 11 21" fill="currentColor" opacity=".68" stroke="none" />
      </>}
      {tab === 'profiles' && <>
        <path d="M4 24V8Q4 6 7 6H13L16 10H26Q28 10 28 13L27 25Q27 27 24 27H7Q4 27 4 24Z" />
        <path d="M4 25L7 15Q7 14 10 14H26" />
        <path d="M15 24Q14 17 23 17Q23 24 15 24M15 24Q9 24 10 19Q14 19 15 24" fill="currentColor" stroke="none" opacity=".8" />
      </>}
      {tab === 'about' && <>
        <path d="M16 27C12 24 8 24 3 24V6Q11 5 16 9Q22 5 29 6V24Q21 24 16 27V9" />
        <path d="M7 12Q10 12 12 14M7 17Q10 17 12 19" />
        <path d="M19 20Q17 13 25 11Q27 18 19 20" fill="currentColor" stroke="none" opacity=".8" />
      </>}
    </svg>
  );
}

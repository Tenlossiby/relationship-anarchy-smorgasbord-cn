/**
 * 关系安那其主义自助拼盘 (Relationship Anarchy Smörgåsbord)
 *
 * Copyright (c) 2025 Tenlossiby
 * Licensed under MIT License
 */

import type { Metadata, Viewport } from 'next';
import './globals.css';
import './botanical.css';
import { AppProvider } from '@/context/AppContext';
import { ThemeProvider } from '@/context/ThemeContext';
import { LanguageProvider } from '@/context/LanguageContext';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#f7f7ef',
};

export const metadata: Metadata = {
  title: {
    default: '关系安那其主义自助拼盘',
    template: '%s | 关系安那其主义自助拼盘',
  },
  description:
    '一个多元包容的关系探索工具，帮助你和伙伴发现和记录动态的关系模式。',
  keywords: [
    '关系安那其',
    'Relationship Anarchy',
    '多元关系',
    'Polyamory',
    '关系探索',
    '沟通工具',
  ],
  authors: [{ name: 'Tenlossiby' }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        {/* The app uses full navigations for local profiles. Paint the stored
            palette before hydration to avoid a white flash between cards. */}
        <script dangerouslySetInnerHTML={{ __html: `
          try {
            const look = new URLSearchParams(location.search).get('look');
            const theme = localStorage.getItem('theme');
            const night = theme === 'dark' || (theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
            const day = localStorage.getItem('ra_day_edition') === 'olive' ? 'olive' : 'paper';
            const edition = ['paper','olive','night'].includes(look) ? look : (night ? 'night' : day);
            document.documentElement.dataset.edition = edition;
            document.documentElement.classList.add(edition === 'night' ? 'dark' : 'light');
          } catch {}
        ` }} />
        <link rel="manifest" href="/manifest.json" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="192x192" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="关系安那其" />
      </head>
      <body className={`antialiased`}>
        <svg aria-hidden="true" width="0" height="0" className="absolute pointer-events-none">
          <defs>
            <filter id="dry-ink" x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="3" seed="19" result="grain" />
              <feDisplacementMap in="SourceGraphic" in2="grain" scale="2" xChannelSelector="R" yChannelSelector="G" result="paint" />
              <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  2.1 0 0 0 -.07" />
              <feComposite in="paint" operator="in" />
            </filter>
          </defs>
        </svg>
        <ThemeProvider>
          <LanguageProvider>
            <AppProvider>
              {children}
            </AppProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

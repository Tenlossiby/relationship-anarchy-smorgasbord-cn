'use client';

import { useLocalParams } from '@/hooks/useLocalParams';
import { exploreRoute, localRoute } from '@/lib/privateRoutes';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Plus } from 'lucide-react';
import { ProfileLetter, ProfileSprig } from '@/components/ProfileArt';
import { useApp } from '@/context/AppContext';
import { BottomNav } from '@/components/BottomNav';
import { useLanguage } from '@/context/LanguageContext';
import { LocalizedLoading } from '@/components/LocalizedLoading';

function ProfileSelectContent() {
  const searchParams = useLocalParams();
  const { profiles } = useApp();
  const { t, perspective, relation } = useLanguage();

  const categories = searchParams.get('categories')?.split(',').filter(Boolean) || [];
  const newProfileHref = categories.length > 0
    ? localRoute('/profiles/new', { categories: categories.join(',') })
    : '/profiles/new';

  const handleSelectProfile = (profileId: string) => {
    if (categories.length > 0) {
      window.location.assign(exploreRoute(profileId, undefined, categories.join(',')));
    } else {
      window.location.assign(exploreRoute(profileId));
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link aria-label={t('我的档案')} href="/profiles" className="-ml-2 rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <ArrowLeft className="size-5" strokeWidth={1.7} />
          </Link>
          <h1 className="font-serif text-xl font-semibold tracking-wide text-foreground">{t('选择档案')}</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {profiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-7 text-center sm:py-12">
            <ProfileLetter />
            <h2 className="mb-3 font-serif text-2xl font-semibold tracking-widest text-foreground">{t('还没有档案')}</h2>
            <p className="text-sm text-muted-foreground mb-6">{t('创建你的第一个关系档案')}</p>
            <Link
              href={newProfileHref}
              className="brush-button flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span>{t('创建档案')}</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <Link
              href={newProfileHref}
              className="brush-button flex w-full items-center justify-center gap-2 rounded-2xl bg-primary px-5 py-4 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-5 w-5" />
              <span>{t('新建档案并开始探索')}</span>
            </Link>

            <div>
              <p className="mb-3 text-sm font-medium text-muted-foreground">{t('或选择已有档案')}</p>
              <div className="space-y-3">
                {profiles.map((profile) => (
                  <button
                    key={profile.id}
                    onClick={() => handleSelectProfile(profile.id)}
                    className="paper-sheet group flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-5 text-left transition-colors hover:border-primary"
                  >
                    <ProfileSprig className="h-8 w-11 -rotate-12 opacity-75" />
                    <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                      <span className="mb-1 block font-serif text-lg font-semibold text-foreground">{profile.name}</span>
                      <span className="block text-sm text-muted-foreground">
                        {perspective(profile.fromName, profile.toName)} · {relation(profile.relationLabel)}
                      </span>
                    </span>
                    <ArrowRight className="size-5 shrink-0 text-muted-foreground group-hover:text-primary" strokeWidth={1.6} aria-hidden />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

export default function ProfileSelectPage() {
  return (
    <Suspense fallback={<LocalizedLoading />}>
      <ProfileSelectContent />
    </Suspense>
  );
}

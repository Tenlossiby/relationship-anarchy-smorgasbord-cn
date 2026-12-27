'use client';

import { useLocalParams } from '@/hooks/useLocalParams';
import { detailRoute, exploreRoute } from '@/lib/privateRoutes';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, Shuffle } from 'lucide-react';
import { CategoryIcon } from '@/components/CategoryIcon';
import { useApp } from '@/context/AppContext';
import { CATEGORIES } from '@/data/categories';
import { BottomNav } from '@/components/BottomNav';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { LocalizedLoading } from '@/components/LocalizedLoading';
import { GrowthBranch } from '../discussion/GrowthBranch';

function ExploreCategorySelectContent() {
  const searchParams = useLocalParams();
  const { profiles } = useApp();
  const { t, tc } = useLanguage();

  const profileId = searchParams.get('id') || '';
  const preSelectedCategories = searchParams.get('categories')?.split(',').filter(Boolean) || [];

  const profile = profiles.find(p => p.id === profileId);

  const getCategoryProgress = (categoryId: string) => {
    return Object.keys(profile?.answers[categoryId]?.answers || {}).length;
  };

  const handleRandomCategory = () => {
    const available = CATEGORIES.filter(c => getCategoryProgress(c.id) < c.cards.length);
    if (available.length === 0) {
      alert(t('所有类别都已填写完成！'));
      return;
    }

    const shuffled = available.sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, 3);
    const ids = selected.map(c => c.id).join(',');

    window.location.assign(exploreRoute(profileId, selected[0].id, ids));
  };

  const handleStartExplore = () => {
    const selected = preSelectedCategories.length ? preSelectedCategories : [CATEGORIES.find(category => getCategoryProgress(category.id) < category.cards.length)?.id || CATEGORIES[0].id];
    const selectedIds = selected.join(',');
    window.location.assign(exploreRoute(profileId, selected[0], selectedIds));
  };

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">{t('档案不存在')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-lg">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2 sm:px-6 sm:py-3">
          <Link
            aria-label={t('档案详情')}
            href={detailRoute(profileId)}
            className="grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-muted hover:text-primary"
          >
            <ArrowLeft className="size-5" aria-hidden />
          </Link>
          <h1 className="font-serif text-lg font-semibold tracking-wide sm:text-xl">{t('选择类别')}</h1>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6 sm:py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 sm:mb-7">
          <button
            onClick={handleRandomCategory}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full border border-primary bg-card px-5 py-2 text-sm font-medium text-primary transition-colors hover:bg-accent sm:w-auto"
          >
            <Shuffle className="size-4" aria-hidden />
            {t('随机抽取 3 个类别')}
          </button>

          {preSelectedCategories.length > 0 && (
            <div className="flex grow items-center justify-between gap-4 sm:justify-end">
              <p className="text-sm text-muted-foreground">
                {t('已选择')} {preSelectedCategories.length} {t('个类别')}
              </p>
              <button
                onClick={handleStartExplore}
                className="brush-button inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {t('开始探索')}
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {CATEGORIES.map(tc).map((category) => {
            const progress = getCategoryProgress(category.id);
            const isCompleted = progress >= category.cards.length;

            return (
              <Link
                key={category.id}
                href={exploreRoute(profileId, category.id)}
                className={cn(
                  'paper-sheet group flex flex-col gap-1.5 rounded-lg border px-3 pt-2 pb-3 transition-colors hover:border-primary sm:gap-2 sm:px-5 sm:py-4',
                  isCompleted ? 'border-primary/50 bg-accent' : 'border-border bg-card'
                )}
              >
                <div className="flex items-center justify-between gap-1">
                  <CategoryIcon id={category.id} className="size-12 shrink-0 text-primary sm:size-16" />
                  <div className="flex items-center gap-1 font-serif text-sm tabular-nums text-muted-foreground">
                    {isCompleted && (
                      <span className="grid size-4 place-items-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3" aria-hidden />
                      </span>
                    )}
                    {progress} / {category.cards.length}
                  </div>
                </div>
                <h2 className="flex-1 text-pretty font-serif text-base font-semibold text-foreground group-hover:text-primary sm:text-lg">
                  {category.zh}
                </h2>
                <GrowthBranch value={progress} total={category.cards.length} compact />
              </Link>
            );
          })}
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

export default function ExploreCategorySelectPage() {
  return (
    <Suspense fallback={<LocalizedLoading />}>
      <ExploreCategorySelectContent />
    </Suspense>
  );
}

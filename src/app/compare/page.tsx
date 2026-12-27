'use client';

import { useLocalParams } from '@/hooks/useLocalParams';
import { useMemo, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, NotebookPen } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CATEGORIES, getCategoryById } from '@/data/categories';
import { STATUS_LABELS, CardAnswerV2 } from '@/types';
import { classifyComparison, getAnswerStatuses, isAnswerEffective } from '@/lib/domain';
import { BottomNav } from '@/components/BottomNav';
import { CategoryIcon } from '@/components/CategoryIcon';
import { ProfileSprig } from '@/components/ProfileArt';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { LocalizedLoading } from '@/components/LocalizedLoading';
import { useSessionState } from '@/hooks/useSessionState';

const profileAccents = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5'];

interface CompareItem {
  cardId: string;
  cardZh: string;
  cardEn: string;
  prompt?: string;
  answers: {
    profileId: string;
    profileName: string;
    answer?: CardAnswerV2;
  }[];
}

function CompareContent() {
  const searchParams = useLocalParams();
  const { profiles } = useApp();
  const { t, tc, perspective } = useLanguage();
  const contentStartRef = useRef<HTMLElement>(null);

  const profileIds = searchParams.get('profiles')?.split(',').filter(Boolean) || [];
  const selectedProfiles = profileIds.map(id => profiles.find(profile => profile.id === id)).filter((profile): profile is typeof profiles[number] => Boolean(profile));

  const [activeCategory, setActiveCategory] = useSessionState(
    `ra_compare_active_category_${profileIds.join('_')}`,
    CATEGORIES[0]?.id || ''
  );

  // 计算对比数据
  const compareData = useMemo(() => {
    if (selectedProfiles.length < 2) return [];

    const category = getCategoryById(activeCategory);
    if (!category) return [];

    const items: CompareItem[] = [];

    for (const card of category.cards) {
      const answers: CompareItem['answers'] = [];

      for (const profile of selectedProfiles) {
        const answer = profile.answers[activeCategory]?.answers[card.id];

        answers.push({
          profileId: profile.id,
          profileName: perspective(profile.direction.author.displayName, profile.direction.subject.displayName),
          answer,
        });
      }

      // 只显示有至少一个回答的卡牌
      if (answers.some(a => isAnswerEffective(a.answer))) {
        items.push({
          cardId: card.id,
          cardZh: card.zh,
          cardEn: card.en,
          prompt: card.prompt,
          answers,
        });
      }
    }

    return items;
  }, [selectedProfiles, activeCategory, perspective]);

  // 计算每个类别的对比项数量
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};

    for (const category of CATEGORIES) {
      let count = 0;
      for (const card of category.cards) {
        const hasAnswer = selectedProfiles.some(profile => {
          return isAnswerEffective(profile.answers[category.id]?.answers[card.id]);
        });
        if (hasAnswer) count++;
      }
      counts[category.id] = count;
    }

    return counts;
  }, [selectedProfiles]);

  useEffect(() => {
    if (!categoryCounts[activeCategory]) {
      const firstWithData = CATEGORIES.find(category => categoryCounts[category.id] > 0);
      if (firstWithData) setActiveCategory(firstWithData.id);
    }
  }, [activeCategory, categoryCounts, setActiveCategory]);

  const switchCategory = (categoryId: string) => {
    if (categoryId === activeCategory) return;
    setActiveCategory(categoryId);
    window.requestAnimationFrame(() => {
      contentStartRef.current?.scrollIntoView({ block: 'start' });
    });
  };

  if (selectedProfiles.length < 2) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <p className="text-muted-foreground mb-4">{t('请选择至少两个档案进行对比')}</p>
        <Link
          href="/profiles"
          className="brush-button px-6 py-3 bg-primary text-primary-foreground rounded-2xl font-medium"
        >
          {t('返回档案列表')}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20 text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-border">
        <div className="max-w-2xl mx-auto px-4 pt-4">
          <div className="flex items-center gap-4 mb-3">
            <Link aria-label={t('我的档案')} href="/profiles" className="-ml-2 rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
              <ArrowLeft className="size-5" strokeWidth={1.7} />
            </Link>
            <h1 className="font-serif text-xl font-semibold tracking-wide text-foreground">{t('档案对比')}</h1>
          </div>

          {/* Selected Profiles */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {selectedProfiles.map((profile, index) => (
              <span
                key={profile.id}
                className="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-border bg-card px-3 py-1 text-sm text-card-foreground"
              >
                <span aria-hidden className={cn('size-2 rounded-full', profileAccents[index % profileAccents.length])} />
                {profile.name}
              </span>
            ))}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="mx-auto flex max-w-2xl gap-2 overflow-x-auto px-4 py-2">
          {CATEGORIES.map((category) => {
            const count = categoryCounts[category.id] || 0;
            if (count === 0) return null;

            return (
              <button
                key={category.id}
                aria-pressed={activeCategory === category.id}
                onClick={() => switchCategory(category.id)}
                className={cn(
                  'flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors border',
                  activeCategory === category.id
                    ? 'bg-secondary text-primary border-primary'
                    : 'bg-card text-card-foreground border-border hover:border-primary'
                )}
              >
                <CategoryIcon id={category.id} className="size-7 shrink-0" />
                <span>{tc(category).zh}</span>
                <span className="text-xs tabular-nums">({count})</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main ref={contentStartRef} className="max-w-2xl mx-auto scroll-mt-44 px-4 py-6">
        {compareData.length === 0 ? (
          <div className="text-center py-16">
            <ProfileSprig className="mx-auto mb-5 w-28 rotate-12 opacity-80" />
            <p className="text-muted-foreground">{t('暂无对比数据')}</p>
            <p className="text-sm text-muted-foreground mt-2">{t('请先在档案中填写该类别的内容')}</p>
          </div>
        ) : (
          <div className="space-y-4">
            {compareData.map((item) => (
              <div key={item.cardId} className="paper-sheet bg-card rounded-2xl overflow-hidden border border-border">
                {/* Card Header */}
                <div className="p-5 bg-secondary/40 border-b border-border">
                  <h3 className="font-serif text-lg font-semibold text-card-foreground">{t(item.cardZh)}</h3>
                  <p className="text-xs text-muted-foreground">{item.cardEn}</p>
                  {item.prompt && (
                    <p className="text-sm leading-relaxed text-foreground mt-2">
                      &quot;{t(item.prompt)}&quot;
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">{t(classifyComparison(item.answers.map(answer => answer.answer)))}</p>
                </div>

                {/* Profile Answers */}
                <div className={cn(
                  'divide-y divide-border [overflow-wrap:anywhere]',
                  item.answers.length === 2 && 'sm:grid sm:grid-cols-2 sm:divide-x sm:divide-y-0'
                )}>
                  {item.answers.map((answer, idx) => {
                    const statuses = getAnswerStatuses(answer.answer);

                    return (
                      <div key={answer.profileId} className="p-5">
                        <p className="mb-3 flex items-start gap-2 text-sm font-medium text-card-foreground">
                          <span aria-hidden className={cn('mt-1.5 size-2 shrink-0 rounded-full', profileAccents[idx % profileAccents.length])} />
                          {answer.profileName}
                        </p>

                        {answer.answer && isAnswerEffective(answer.answer) ? (
                          <>
                            <div className="flex flex-wrap gap-1.5 mb-2">
                              {statuses.map(status => { const config = STATUS_LABELS[status]; return (
                                  <span
                                    key={status}
                                    className="px-3 py-1 rounded-full text-xs font-medium text-white"
                                    style={{ backgroundColor: config.color }}
                                  >
                                    {t(config.zh)}
                                  </span>
                                ); })}
                              {answer.answer.participation && <span className="px-3 py-1 rounded-full text-xs font-medium bg-muted text-foreground">{t(({ self: '我会参与', other: '对方会参与', together: '共同参与', varies: '视情况而定' } as const)[answer.answer.participation])}</span>}
                            </div>
                            {answer.answer.note && (
                              <p className="flex items-start gap-2 whitespace-pre-wrap rounded-lg bg-background p-3 text-sm leading-relaxed text-foreground">
                                <NotebookPen className="mt-1 size-4 shrink-0 text-primary" strokeWidth={1.6} aria-hidden />
                                {answer.answer.note}
                              </p>
                            )}
                          </>
                        ) : (
                          <p className="text-sm text-muted-foreground">{t('未作答')}</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<LocalizedLoading />}>
      <CompareContent />
    </Suspense>
  );
}

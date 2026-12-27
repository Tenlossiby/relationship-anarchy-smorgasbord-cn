'use client';

import { useLocalParams } from '@/hooks/useLocalParams';
import { detailRoute, exploreRoute } from '@/lib/privateRoutes';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Lightbulb } from 'lucide-react';
import { CategoryIcon } from '@/components/CategoryIcon';
import { useApp } from '@/context/AppContext';
import { getCategoryById } from '@/data/categories';
import { STATUS_LABELS, StatusLabel, Participation, Profile } from '@/types';
import { getAnswerStatuses, SUGGESTED_STATUS_VALUES } from '@/lib/domain';
import { updateCardAnswer, getAnswer, getProfile, markCardViewed } from '@/lib/storageV2';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { LocalizedLoading } from '@/components/LocalizedLoading';
import { GrowthBranch } from './GrowthBranch';
import styles from './reading.module.css';

function CardDiscussionContent({ searchParams }: { searchParams: URLSearchParams }) {
  const { refreshProfiles } = useApp();
  const { t, tc } = useLanguage();

  const profileId = searchParams.get('id') || '';
  const categoryId = searchParams.get('category') || '';
  const preSelectedCategories = searchParams.get('categories')?.split(',').filter(Boolean) || [];

  const [profile, setProfile] = useState<Profile | undefined>(undefined);
  const category = getCategoryById(categoryId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedStatuses, setSelectedStatuses] = useState<StatusLabel[]>([]);
  const [participation, setParticipation] = useState<Participation | undefined>();
  const [note, setNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setProfile(getProfile(profileId));
  }, [profileId]);

  useEffect(() => {
    if (profile && category) {
      // 加载当前卡牌的已有回答
      const cardAnswer = getAnswer(profile, categoryId, category.cards[currentIndex]?.id);
      setSelectedStatuses(getAnswerStatuses(cardAnswer)); setParticipation(cardAnswer?.participation); setNote(cardAnswer?.note || '');
    }
  }, [profile, category, currentIndex, categoryId]);

  useEffect(() => {
    if (!profile?.permissions.editable || !category) return;
    const card = category.cards[currentIndex];
    if (!card) return;
    const persistOnLeave = () => updateCardAnswer(profileId, categoryId, { cardId: card.id, statuses: selectedStatuses, participation, note, updatedAt: new Date().toISOString() });
    window.addEventListener('pagehide', persistOnLeave);
    window.addEventListener('beforeunload', persistOnLeave);
    return () => { window.removeEventListener('pagehide', persistOnLeave); window.removeEventListener('beforeunload', persistOnLeave); };
  }, [profile, category, currentIndex, profileId, categoryId, selectedStatuses, participation, note]);

  if (!profile || !category) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">{t('加载中...')}</p>
      </div>
    );
  }

  const currentCard = category.cards[currentIndex];
  const localizedCategory = tc(category);
  const localizedCurrentCard = localizedCategory.cards[currentIndex];
  const totalCards = category.cards.length;
  const isReadOnly = !profile.permissions.editable;
  const conversationPrompts = [localizedCurrentCard.prompt, ...(localizedCurrentCard.reflectionPrompts || [])].filter((prompt): prompt is string => Boolean(prompt));

  const persistCurrent = () => {
    if (isReadOnly) return;
    updateCardAnswer(profileId, categoryId, { cardId: currentCard.id, statuses: selectedStatuses, participation, note, updatedAt: new Date().toISOString() });
    const savedProfile = getProfile(profileId);
    if (savedProfile) setProfile(savedProfile);
    refreshProfiles();
  };

  const toggleStatus = (status: StatusLabel) => setSelectedStatuses(prev => prev.includes(status) ? prev.filter(item => item !== status) : [...prev, status]);

  const saveAndNext = async () => {
    if (isReadOnly) return;
    setIsSaving(true);

    persistCurrent();

    // 跳转到下一张
    if (currentIndex < totalCards - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // 类别完成，检查是否还有预选类别
      if (preSelectedCategories.length > 0) {
        const currentIndexInPreSelected = preSelectedCategories.indexOf(categoryId);
        if (currentIndexInPreSelected !== -1 && currentIndexInPreSelected < preSelectedCategories.length - 1) {
          // 跳到下一个预选类别
          const nextCategoryId = preSelectedCategories[currentIndexInPreSelected + 1];
          window.location.assign(exploreRoute(profileId, nextCategoryId, preSelectedCategories.join(',')));
        } else {
          // 预选类别都完成了，跳到档案详情页
          window.location.assign(detailRoute(profileId));
        }
      } else {
        // 没有预选类别，返回选择页面
        window.location.assign(exploreRoute(profileId));
      }
    }

    setIsSaving(false);
  };

  const skipCard = () => {
    if (isReadOnly) return;
    markCardViewed(profileId, categoryId, currentCard.id);
    const savedProfile = getProfile(profileId);
    if (savedProfile) setProfile(savedProfile);
    refreshProfiles();
    if (currentIndex < totalCards - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // 类别完成，检查是否还有预选类别
      if (preSelectedCategories.length > 0) {
        const currentIndexInPreSelected = preSelectedCategories.indexOf(categoryId);
        if (currentIndexInPreSelected !== -1 && currentIndexInPreSelected < preSelectedCategories.length - 1) {
          // 跳到下一个预选类别
          const nextCategoryId = preSelectedCategories[currentIndexInPreSelected + 1];
          window.location.assign(exploreRoute(profileId, nextCategoryId, preSelectedCategories.join(',')));
        } else {
          // 预选类别都完成了，跳到档案详情页
          window.location.assign(detailRoute(profileId));
        }
      } else {
        // 没有预选类别，返回选择页面
        window.location.assign(exploreRoute(profileId));
      }
    }
  };

  const goToPrev = () => {
    persistCurrent();
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const goToNext = () => {
    persistCurrent();
    if (currentIndex < totalCards - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-32 lg:pb-10">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-lg">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-[3rem_1fr_3rem] items-center gap-2 pt-1.5 sm:pt-3">
            <Link
              aria-label={t('档案详情')}
              href={detailRoute(profileId)}
              onClick={persistCurrent}
              className="grid size-11 place-items-center rounded-full text-foreground transition-colors hover:bg-muted hover:text-primary"
            >
              <ArrowLeft className="size-5" aria-hidden />
            </Link>
            <h1 className="text-center font-serif text-lg font-semibold tracking-widest sm:text-xl">
              {localizedCategory.zh}
            </h1>
            <span className="text-right font-serif text-base text-muted-foreground tabular-nums">
              <span className="font-medium text-primary">{currentIndex + 1}</span> / {totalCards}
            </span>
          </div>
          <GrowthBranch value={currentIndex + 1} total={totalCards} />
        </div>
      </header>

      <main className="mx-auto grid max-w-2xl gap-6 px-4 py-5 sm:px-6 sm:py-8 lg:max-w-5xl lg:grid-cols-2 lg:items-start lg:gap-12 lg:py-12">
        <article className="paper-sheet relative isolate flex flex-col rounded-lg border border-border bg-card px-5 text-card-foreground sm:px-8 lg:min-h-[31rem]">
          <div className="flex flex-1 flex-col justify-center py-5 text-center lg:pb-10 lg:pt-7" aria-live="polite" aria-atomic="true">
            <CategoryIcon id={category.id} className="mx-auto mb-2 size-16 text-primary lg:mb-5 lg:size-28" />
            <h2 className="text-balance font-serif text-2xl font-semibold leading-snug tracking-wide sm:text-3xl">
              {localizedCurrentCard.zh}
            </h2>
            <p lang="en" className="mt-1 font-serif text-base italic text-muted-foreground">
              {localizedCurrentCard.en}
            </p>
            {conversationPrompts.length > 0 && (
              <>
                <svg aria-hidden viewBox="0 0 120 20" className="ink-edge mx-auto my-3 h-5 w-28 fill-primary opacity-75 lg:my-5">
                  <path d="M1 11Q24 9 49 10L55 11Q36 12 1 11M119 10Q84 12 65 11Q89 9 119 10" />
                  <path d="M60 11Q52 12 48 4Q57 3 60 11M60 11Q66 9 70 17Q63 18 60 11" opacity=".72" />
                  <path d="M58 11Q58 5 66 2Q65 10 58 11" />
                </svg>
                <p className="text-pretty font-serif text-lg font-medium leading-relaxed sm:text-xl sm:leading-relaxed">
                  {conversationPrompts[0]}
                </p>
                {conversationPrompts.slice(1).map(prompt => (
                  <p key={prompt} className="mt-3 text-pretty text-sm leading-6 text-muted-foreground sm:text-[15px] sm:leading-7">
                    {prompt}
                  </p>
                ))}
              </>
            )}
          </div>
          <div className="flex items-center justify-between border-t border-border py-1.5">
            <button
              onClick={goToPrev}
              disabled={currentIndex === 0}
              className="flex min-h-11 items-center gap-1 text-sm text-primary enabled:hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:opacity-60"
            >
              <ChevronLeft className="size-4" aria-hidden />
              {t('上一张')}
            </button>
            <button
              onClick={goToNext}
              disabled={currentIndex === totalCards - 1}
              className="flex min-h-11 items-center gap-1 text-sm text-primary enabled:hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:opacity-60"
            >
              {t('下一张')}
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
        </article>

        <div className="space-y-5">
          <fieldset>
            <legend className="mb-3 font-serif text-lg font-semibold tracking-wide">{t('建议标记方式（可多选）')}</legend>
            <div className="grid grid-cols-6 gap-2 sm:gap-2.5">
              {SUGGESTED_STATUS_VALUES.map((status, index) => {
                const config = STATUS_LABELS[status];
                const isSelected = selectedStatuses.includes(status);

                return (
                  <button
                    key={status}
                    onClick={() => toggleStatus(status)}
                    disabled={isReadOnly}
                    aria-pressed={isSelected}
                    className={cn(
                      styles.marker,
                      'flex min-h-12 items-center justify-center gap-1.5 border px-1 py-2 font-serif text-[15px] font-semibold transition-colors sm:gap-2 sm:text-base',
                      index < 3 ? 'col-span-2' : 'col-span-3',
                      isSelected
                        ? 'border-transparent text-white'
                        : 'border-border bg-card text-card-foreground enabled:hover:border-primary enabled:hover:bg-accent'
                    )}
                    style={isSelected ? { backgroundColor: config.color } : undefined}
                  >
                    {isSelected ? (
                      <Check className="size-5 shrink-0" aria-hidden />
                    ) : (
                      <svg
                        aria-hidden viewBox="0 0 24 24" fill={config.color}
                        className="ink-edge size-5 shrink-0 dark:brightness-150"
                      >
                        <path d="M4 19C6 8 8 7 21 3C20 11 18 19 4 19" />
                        <path d="M3 21Q7 14 17 7" fill="none" stroke="var(--card)" strokeWidth="1.3" opacity=".74" />
                        <path d="M2 22Q4 17 12 11Q6 18 4 22" />
                      </svg>
                    )}
                    {t(config.zh)}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <details className="group -my-2 text-sm text-muted-foreground">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 hover:text-primary [&::-webkit-details-marker]:hidden">
              <Lightbulb className="size-4" aria-hidden />
              {t('提示：')}
              <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
            </summary>
            <p className="mb-3 border-l-2 border-primary/40 pl-4 leading-7">
              {t('不同的人对同一个词汇可能有不同的定义。这个工具依赖于你和伙伴之间的互动和沟通，它不会独立于关系而存在。请勇敢地用你自己的理解与伙伴一起讨论，没有标准答案，只有你们共同定义的答案。')}
            </p>
          </details>

          <div>
            <label className="mb-2 block text-sm font-medium" htmlFor="participation">{t('如果需要区分行动者')}</label>
            <select
              id="participation"
              disabled={isReadOnly}
              value={participation || ''}
              onChange={event => setParticipation((event.target.value || undefined) as Participation | undefined)}
              className="min-h-12 w-full rounded-md border border-input bg-card px-3 py-2 text-base text-card-foreground focus:border-primary focus:outline-primary"
            >
              <option value="">{t('暂不区分')}</option>
              <option value="self">{t('主要由我')}</option>
              <option value="other">{t('主要由对方')}</option>
              <option value="together">{t('一起')}</option>
              <option value="varies">{t('视情况而定')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="note" className="mb-2 block text-sm font-medium">{t('备注（可选）')}</label>
            <textarea
              id="note"
              value={note}
              disabled={isReadOnly}
              onChange={event => setNote(event.target.value)}
              placeholder={t('记录你的想法、偏好或需要讨论的内容...')}
              className={cn(styles.notes, 'block min-h-24 w-full resize-y rounded-md border border-input bg-card px-4 py-2 text-base leading-8 text-card-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-primary')}
            />
          </div>

          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur-lg lg:static lg:border-none lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="mx-auto flex max-w-2xl gap-3 sm:px-2 lg:px-0">
              {isReadOnly ? (
                <p className="w-full py-2 text-center text-sm leading-6 text-muted-foreground">
                  {t('这是收到的只读快照；如需修改，请从档案页创建可编辑副本。')}
                </p>
              ) : (
                <>
                  <button
                    onClick={skipCard}
                    className="min-h-12 flex-1 rounded-full border border-border bg-card font-medium text-card-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    {t('跳过')}
                  </button>
                  <button
                    onClick={saveAndNext}
                    disabled={isSaving}
                    className="brush-button flex min-h-12 flex-[2] items-center justify-center gap-2 rounded-full bg-primary font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-70"
                  >
                    {isSaving ? t('保存中...') : (currentIndex < totalCards - 1 ? t('保存并继续') : t('完成'))}
                    <ArrowRight className="size-4" aria-hidden />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CardDiscussionPage() {
  const params = useLocalParams();
  return (
    <Suspense fallback={<LocalizedLoading />}>
      <CardDiscussionContent key={params.toString()} searchParams={params} />
    </Suspense>
  );
}

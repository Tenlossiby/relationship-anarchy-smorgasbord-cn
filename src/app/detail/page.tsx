'use client';

import { useLocalParams } from '@/hooks/useLocalParams';
import { detailRoute, exploreRoute, localRoute } from '@/lib/privateRoutes';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Download, Share2, NotebookPen } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CATEGORIES, getTotalCards } from '@/data/categories';
import { exportProfileToText, generateShareCode } from '@/lib/storageV2';
import { BottomNav } from '@/components/BottomNav';
import { CategoryIcon } from '@/components/CategoryIcon';
import { ProfileProgress, ProfileSprig } from '@/components/ProfileArt';
import { STATUS_LABELS, type CardAnswerV2 } from '@/types';
import { getAnswerStatuses, isAnswerEffective } from '@/lib/domain';
import { useLanguage } from '@/context/LanguageContext';

export default function ProfileDetailPage() {
  const searchParams = useLocalParams();
  const { profiles, createProfileCopy } = useApp();
  const { t, tc, perspective, relation, locale } = useLanguage();
  const profileId = searchParams.get('id') || '';

  const profile = profiles.find(p => p.id === profileId);
  const totalCards = getTotalCards();
  const firstIncompleteCategory = CATEGORIES.find(category => Object.keys(profile?.answers[category.id]?.answers || {}).length < category.cards.length);

  if (!profile) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">{t('档案不存在')}</p>
      </div>
    );
  }

  const completedCards = Object.values(profile.answers).reduce((sum, category) => sum + Object.keys(category.answers).length, 0);
  const progressPercent = Math.round((completedCards / totalCards) * 100);

  const handleExport = () => {
    const text = exportProfileToText(profile, true, locale);
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${profile.name}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    const shareText = generateShareCode(profile, locale);
    try {
      await navigator.clipboard.writeText(shareText);
      alert(t('档案口令已复制到剪贴板！'));
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = shareText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      alert(t('档案口令已复制到剪贴板！'));
    }
  };

  const handleCreateCopy = () => {
    if (!profile) return;
    const copy = createProfileCopy(profile);
    window.location.assign(detailRoute(copy.id));
  };

  // 获取已填写的所有答案
  const getCompletedAnswers = () => {
    const answers: Array<{
      category: typeof CATEGORIES[0];
      cardId: string;
      card: typeof CATEGORIES[0]['cards'][0];
      answer: CardAnswerV2;
    }> = [];

    Object.values(profile.answers).forEach(catProgress => {
      const category = CATEGORIES.find(c => c.id === catProgress.categoryId);
      if (!category) return;

      Object.values(catProgress.answers).forEach(answer => {
        if (isAnswerEffective(answer)) {
          const card = category.cards.find(c => c.id === answer.cardId);
          if (card) {
            answers.push({
              category,
              cardId: answer.cardId,
              card,
              answer,
            });
          }
        }
      });
    });

    return answers;
  };

  const completedAnswers = getCompletedAnswers();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              aria-label={t('我的档案')} href={localRoute('/profiles', { highlight: profileId })}
              className="-ml-2 rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="size-5" strokeWidth={1.7} />
            </Link>
            <h1 className="font-serif text-xl font-semibold tracking-wide text-foreground">{t('档案详情')}</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6 [overflow-wrap:anywhere]">
        {/* Profile Info Card */}
        <div className="paper-sheet mb-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
          <h2 className="mb-2 flex items-center justify-between gap-3 font-serif text-2xl font-semibold tracking-wide text-foreground">
            {profile.title}
            <ProfileSprig className="h-9 w-20 rotate-12 opacity-80" />
          </h2>
          <div className="space-y-3 text-sm">
            <div className="mb-5 leading-relaxed text-primary">
              {perspective(profile.direction.author.displayName, profile.direction.subject.displayName)}
            </div>
            <div className="flex justify-between gap-4">
              <span className="shrink-0 text-muted-foreground">{t('关系标签')}</span>
              <span className="text-right font-medium text-foreground">{profile.relationLabels.map(relation).join('、') || t('未设置')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">{t('创建时间')}</span>
              <span className="text-foreground">
                {new Date(profile.createdAt).toLocaleDateString('zh-CN')}
              </span>
            </div>
            {profile.provenance.kind === 'imported' && (
              <div className="flex justify-between gap-4">
                <span className="shrink-0 text-muted-foreground">{t('导入来源')}</span>
                <span className="text-right text-primary">
                  <Download className="mr-1 inline size-4" strokeWidth={1.6} aria-hidden />
                  {profile.provenance.sourceProfileId}
                </span>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">{t('探索进度')}</span>
              <span className="text-primary font-medium">{completedCards}/{totalCards}</span>
            </div>
            <ProfileProgress percent={progressPercent} />
          </div>
        </div>

        {/* Export & Share Buttons */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={handleExport}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-card rounded-xl border border-border text-foreground hover:border-primary transition-colors"
          >
            <Download className="size-5" strokeWidth={1.6} />
            <span>{t('导出 TXT')}</span>
          </button>
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-card rounded-xl border border-border text-foreground hover:border-primary transition-colors"
          >
            <Share2 className="size-5" strokeWidth={1.6} />
            <span>{t('分享口令')}</span>
          </button>
        </div>
        {!profile.permissions.editable && <button onClick={handleCreateCopy} className="brush-button w-full mb-6 py-3 bg-primary text-primary-foreground rounded-xl font-medium">{t('基于此档案创建可编辑副本')}</button>}

        {/* Completed Answers Comparison */}
        {completedAnswers.length > 0 ? (
          <div className="mb-6">
            <h3 className="mb-3 font-serif text-lg font-semibold text-foreground">{t('已填项目')}</h3>
            <div className="space-y-3">
              {completedAnswers.map((answer) => (
                <div
                  key={`${answer.category.id}-${answer.cardId}`}
                  className="paper-sheet rounded-2xl border border-border bg-card p-5"
                >
                  <div className="mb-3 flex items-center gap-3">
                    <CategoryIcon id={answer.category.id} className="size-11 shrink-0 text-primary" />
                    <div className="flex-1">
                      <div className="text-xs text-muted-foreground mb-1">{tc(answer.category).zh}</div>
                      <div className="font-medium text-foreground">{tc(answer.category).cards.find(card => card.id === answer.card.id)?.zh || answer.card.zh}</div>
                    </div>
                  </div>
                  {(getAnswerStatuses(answer.answer).length || answer.answer.participation || answer.answer.legacy?.needsReview) && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {getAnswerStatuses(answer.answer).map(status => <span key={status} className="px-3 py-1 rounded-full text-xs text-white" style={{ backgroundColor: STATUS_LABELS[status].color }}>{t(STATUS_LABELS[status].zh)}</span>)}
                      {answer.answer.participation && <span className="px-3 py-1 rounded-full text-xs bg-muted text-foreground">{t(({ self: '我会参与', other: '对方会参与', together: '共同参与', varies: '视情况而定' } as const)[answer.answer.participation])}</span>}
                      {answer.answer.legacy?.needsReview && <span className="px-3 py-1 rounded-full text-xs border border-primary text-primary">{t('旧状态需要复核')}</span>}
                    </div>
                  )}
                  {answer.answer.note && (
                    <div className="mt-3 flex items-start gap-2 whitespace-pre-wrap rounded-lg bg-background p-3 text-sm leading-relaxed text-foreground">
                      <NotebookPen className="mt-1 size-4 shrink-0 text-primary" strokeWidth={1.6} aria-hidden />
                      {answer.answer.note}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Continue Exploration Button (if not complete) */}
        {completedCards < totalCards && (
          <div className="mt-6">
            <Link
              href={firstIncompleteCategory ? exploreRoute(profile.id, firstIncompleteCategory.id) : exploreRoute(profile.id)}
              className="brush-button flex items-center justify-center gap-2 w-full py-4 bg-primary text-primary-foreground rounded-2xl font-medium hover:bg-primary/90 transition-colors"
            >
              <span>{t('继续探索')}</span>
              <ArrowRight className="size-5" strokeWidth={1.6} aria-hidden />
            </Link>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

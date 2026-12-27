'use client';

import { useLocalParams } from '@/hooks/useLocalParams';
import { detailRoute, exploreRoute, localRoute } from '@/lib/privateRoutes';
import Link from 'next/link';
import { ArrowLeft, Download, Share2, Play } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { CATEGORIES, getTotalCards } from '@/data/categories';
import { exportProfileToText, generateShareCode } from '@/lib/storageV2';
import { BottomNav } from '@/components/BottomNav';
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
      <div className="min-h-screen bg-[#F5F1EB] flex items-center justify-center">
        <p className="text-[#6B6B6B]">{t('档案不存在')}</p>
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
    <div className="min-h-screen bg-[#F5F1EB] pb-24">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#F5F1EB]/90 backdrop-blur-lg border-b border-[#D9D4CC]">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              aria-label={t('我的档案')} href={localRoute('/profiles', { highlight: profileId })}
              className="p-1 text-[#6B6B6B] hover:text-[#4A4A4A]"
            >
              <ArrowLeft className="w-6 h-6" />
            </Link>
            <h1 className="text-lg font-bold text-[#4A4A4A]">{t('档案详情')}</h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Profile Info Card */}
        <div className="bg-white rounded-2xl p-5 mb-6 shadow-sm">
          <h2 className="text-xl font-bold text-[#4A4A4A] mb-4">{profile.title}</h2>
          <div className="space-y-2 text-sm">
            <div className="rounded-xl bg-[#F5F1EB] px-3 py-2 text-[#4A4A4A]">
              {perspective(profile.direction.author.displayName, profile.direction.subject.displayName)}
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">{t('关系标签')}</span>
                <span className="text-[#4A4A4A] font-medium">{profile.relationLabels.map(relation).join('、') || t('未设置')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#6B6B6B]">{t('创建时间')}</span>
              <span className="text-[#4A4A4A]">
                {new Date(profile.createdAt).toLocaleDateString('zh-CN')}
              </span>
            </div>
            {profile.provenance.kind === 'imported' && (
              <div className="flex justify-between">
                <span className="text-[#6B6B6B]">{t('导入来源')}</span>
                <span className="text-[#5B8DBE]">📥 {profile.provenance.sourceProfileId}</span>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          <div className="mt-4 pt-4 border-t border-[#E8E2DA]">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-[#6B6B6B]">{t('探索进度')}</span>
              <span className="text-[#7A9B76] font-medium">{completedCards}/{totalCards}</span>
            </div>
            <div className="h-3 bg-[#E8E2DA] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#7A9B76] rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Export & Share Buttons */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={handleExport}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-white rounded-xl border border-[#D9D4CC] text-[#4A4A4A] hover:border-[#7A9B76] transition-colors"
          >
            <Download className="w-5 h-5" />
            <span>{t('导出 TXT')}</span>
          </button>
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-white rounded-xl border border-[#D9D4CC] text-[#4A4A4A] hover:border-[#7A9B76] transition-colors"
          >
            <Share2 className="w-5 h-5" />
            <span>{t('分享口令')}</span>
          </button>
        </div>
        {!profile.permissions.editable && <button onClick={handleCreateCopy} className="w-full mb-6 py-3 bg-[#52704E] text-white rounded-xl font-medium">{t('基于此档案创建可编辑副本')}</button>}

        {/* Completed Answers Comparison */}
        {completedAnswers.length > 0 ? (
          <div className="mb-6">
            <h3 className="text-sm font-medium text-[#6B6B6B] mb-3">{t('已填项目')}</h3>
            <div className="space-y-3">
              {completedAnswers.map((answer) => (
                <div
                  key={`${answer.category.id}-${answer.cardId}`}
                  className="bg-white rounded-xl p-4 shadow-sm"
                >
                  <div className="flex items-start gap-2 mb-2">
                    <span className="text-lg">{answer.category.icon}</span>
                    <div className="flex-1">
                      <div className="text-xs text-[#6B6B6B] mb-1">{tc(answer.category).zh}</div>
                      <div className="text-sm font-medium text-[#4A4A4A]">{tc(answer.category).cards.find(card => card.id === answer.card.id)?.zh || answer.card.zh}</div>
                    </div>
                  </div>
                  {(getAnswerStatuses(answer.answer).length || answer.answer.participation || answer.answer.legacy?.needsReview) && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {getAnswerStatuses(answer.answer).map(status => <span key={status} className="px-3 py-1 rounded-full text-xs text-white" style={{ backgroundColor: STATUS_LABELS[status].color }}>{t(STATUS_LABELS[status].zh)}</span>)}
                      {answer.answer.participation && <span className="px-3 py-1 rounded-full text-xs bg-[#E8F0F8] text-[#4A4A4A]">{t(({ self: '我会参与', other: '对方会参与', together: '共同参与', varies: '视情况而定' } as const)[answer.answer.participation])}</span>}
                      {answer.answer.legacy?.needsReview && <span className="px-3 py-1 rounded-full text-xs bg-[#F7E7C6] text-[#8A641D]">{t('旧状态需要复核')}</span>}
                    </div>
                  )}
                  {answer.answer.note && (
                    <div className="mt-2 text-xs text-[#6B6B6B] bg-[#F5F1EB] rounded-lg p-2">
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
              className="flex items-center justify-center gap-2 w-full py-4 bg-[#52704E] text-white rounded-2xl font-medium hover:bg-[#5A7B56] transition-colors"
            >
              <Play className="w-5 h-5" />
              <span>{t('继续探索')}</span>
            </Link>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

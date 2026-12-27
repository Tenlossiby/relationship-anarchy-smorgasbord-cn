'use client';

import { useLocalParams } from '@/hooks/useLocalParams';
import { detailRoute, exploreRoute } from '@/lib/privateRoutes';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { RELATION_LABELS } from '@/types';
import { BottomNav } from '@/components/BottomNav';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';
import { LocalizedLoading } from '@/components/LocalizedLoading';
import { useSessionState } from '@/hooks/useSessionState';

const emptyProfileDraft = {
  name: '',
  fromName: '',
  toName: '',
  relationLabel: '',
  customLabel: '',
};

function NewProfileContent() {
  const searchParams = useLocalParams();
  const { createNewProfile } = useApp();
  const { t } = useLanguage();

  const categories = searchParams.get('categories')?.split(',').filter(Boolean) || [];

  const [draft, setDraft, clearDraft] = useSessionState('ra_new_profile_draft', emptyProfileDraft);
  const { name, fromName, toName, relationLabel, customLabel } = draft;

  const handleCreate = () => {
    const finalLabel = relationLabel === '其他' ? customLabel || relationLabel : relationLabel;

    if (!fromName || !toName || !finalLabel) {
      alert(t('请填写所有必填字段'));
      return;
    }

    let profile;
    try {
      profile = createNewProfile(name || `${fromName} & ${toName}`, fromName, toName, finalLabel);
    } catch {
      alert(t('无法验证现有档案，已停止覆盖。'));
      return;
    }
    clearDraft();

    if (categories.length > 0) {
      window.location.assign(exploreRoute(profile.id, categories[0], categories.join(',')));
    } else {
      window.location.assign(detailRoute(profile.id));
    }
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-[#777777] dark:border-[#AAAAAA]">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link aria-label={t('我的档案')} href="/profiles" className="p-1 text-foreground hover:text-foreground">
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <h1 className="text-lg font-bold text-foreground">{t('创建档案')}</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="bg-card rounded-2xl p-6 shadow-sm space-y-6">
          {/* 档案名称 */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-foreground mb-2">
              {t('档案名称（可选）')}
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setDraft(current => ({ ...current, name: e.target.value }))}
              placeholder={t('例如：小明 & 小红')}
              className="w-full bg-card text-card-foreground placeholder:text-[#686868] dark:placeholder:text-[#C5BEB3] px-4 py-3 rounded-xl border border-[#777777] dark:border-[#AAAAAA] focus:border-[#7A9B76] focus:outline-primary transition-colors"
            />
          </div>

          {/* 你的名字 */}
          <div>
            <label htmlFor="fromName" className="block text-sm font-medium text-foreground mb-2">
              {t('你的名字')} <span className="text-[#A33B3B] dark:text-[#FFA8A8]">*</span>
            </label>
            <input
              type="text"
              id="fromName"
              value={fromName}
              onChange={(e) => setDraft(current => ({ ...current, fromName: e.target.value }))}
              placeholder={t('例如：小明')}
              className="w-full bg-card text-card-foreground placeholder:text-[#686868] dark:placeholder:text-[#C5BEB3] px-4 py-3 rounded-xl border border-[#777777] dark:border-[#AAAAAA] focus:border-[#7A9B76] focus:outline-primary transition-colors"
            />
          </div>

          {/* 对方名字 */}
          <div>
            <label htmlFor="toName" className="block text-sm font-medium text-foreground mb-2">
              {t('对方名字')} <span className="text-[#A33B3B] dark:text-[#FFA8A8]">*</span>
            </label>
            <input
              type="text"
              id="toName"
              value={toName}
              onChange={(e) => setDraft(current => ({ ...current, toName: e.target.value }))}
              placeholder={t('例如：小红')}
              className="w-full bg-card text-card-foreground placeholder:text-[#686868] dark:placeholder:text-[#C5BEB3] px-4 py-3 rounded-xl border border-[#777777] dark:border-[#AAAAAA] focus:border-[#7A9B76] focus:outline-primary transition-colors"
            />
          </div>

          {/* 关系标签 */}
          <div>
            <label htmlFor="relationLabel" className="block text-sm font-medium text-foreground mb-2">
              {t('关系标签')} <span className="text-[#A33B3B] dark:text-[#FFA8A8]">*</span>
            </label>
            <select
              id="relationLabel"
              value={relationLabel}
              onChange={(e) => setDraft(current => ({ ...current, relationLabel: e.target.value }))}
              className="w-full bg-card text-card-foreground placeholder:text-[#686868] dark:placeholder:text-[#C5BEB3] px-4 py-3 rounded-xl border border-[#777777] dark:border-[#AAAAAA] focus:border-[#7A9B76] focus:outline-primary transition-colors"
            >
              <option value="">{t('选择标签')}</option>
              {RELATION_LABELS.map((label) => (
                <option key={label.value} value={label.value}>
                  {t(label.label)}
                </option>
              ))}
            </select>

            {/* 自定义标签输入框 */}
            {relationLabel === '其他' && (
              <div className="mt-2">
                <input
                  type="text"
                  aria-label={t('请输入自定义标签（可选）')}
                  value={customLabel}
                  onChange={(e) => setDraft(current => ({ ...current, customLabel: e.target.value }))}
                  placeholder={t('请输入自定义标签（可选）')}
                  className="w-full bg-card text-card-foreground placeholder:text-[#686868] dark:placeholder:text-[#C5BEB3] px-4 py-3 rounded-xl border border-[#777777] dark:border-[#AAAAAA] focus:border-[#7A9B76] focus:outline-primary transition-colors"
                />
              </div>
            )}
          </div>
        </div>

        {/* Create Button */}
        <button
          onClick={handleCreate}
          disabled={!fromName || !toName || !relationLabel}
          className={cn(
            'w-full mt-6 py-4 rounded-2xl font-medium text-white transition-all',
            fromName && toName && relationLabel
              ? 'bg-[#52704E] hover:bg-[#435F40]'
              : 'bg-[#C5BEB3] cursor-not-allowed'
          )}
        >
          {t('创建档案')}
        </button>
      </main>

      <BottomNav />
    </div>
  );
}

export default function NewProfilePage() {
  return (
    <Suspense fallback={<LocalizedLoading />}>
      <NewProfileContent />
    </Suspense>
  );
}

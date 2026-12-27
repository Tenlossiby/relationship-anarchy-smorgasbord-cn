'use client';

import { useLocalParams } from '@/hooks/useLocalParams';
import { detailRoute, exploreRoute } from '@/lib/privateRoutes';
import { Suspense } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ProfileSprig } from '@/components/ProfileArt';
import { useApp } from '@/context/AppContext';
import { RELATION_LABELS } from '@/types';
import { BottomNav } from '@/components/BottomNav';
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

const fieldClass = 'w-full min-w-0 border-b border-input bg-transparent px-1 py-3 text-card-foreground placeholder:text-muted-foreground transition-colors focus:border-primary focus:outline-primary';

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
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link aria-label={t('我的档案')} href="/profiles" className="-ml-2 rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
            <ArrowLeft className="size-5" strokeWidth={1.7} />
          </Link>
          <h1 className="font-serif text-xl font-semibold tracking-wide text-foreground">{t('创建档案')}</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        <div className="paper-sheet grid grid-cols-1 gap-5 rounded-2xl border border-border bg-card p-5 sm:grid-cols-2 sm:gap-7 sm:p-8">
          {/* 档案名称 */}
          <div className="sm:col-span-2">
            <label htmlFor="name" className="mb-2 flex items-center justify-between gap-2 text-sm font-medium text-foreground">
              {t('档案名称（可选）')}
              <ProfileSprig className="h-9 w-20 rotate-12 opacity-80" />
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setDraft(current => ({ ...current, name: e.target.value }))}
              placeholder={t('例如：小明 & 小红')}
              className={fieldClass}
            />
          </div>

          {/* 你的名字 */}
          <div>
            <label htmlFor="fromName" className="block text-sm font-medium text-foreground mb-2">
              {t('你的名字')} <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              id="fromName"
              value={fromName}
              onChange={(e) => setDraft(current => ({ ...current, fromName: e.target.value }))}
              placeholder={t('例如：小明')}
              className={fieldClass}
            />
          </div>

          {/* 对方名字 */}
          <div>
            <label htmlFor="toName" className="block text-sm font-medium text-foreground mb-2">
              {t('对方名字')} <span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              id="toName"
              value={toName}
              onChange={(e) => setDraft(current => ({ ...current, toName: e.target.value }))}
              placeholder={t('例如：小红')}
              className={fieldClass}
            />
          </div>

          {/* 关系标签 */}
          <div className="sm:col-span-2">
            <label htmlFor="relationLabel" className="block text-sm font-medium text-foreground mb-2">
              {t('关系标签')} <span className="text-destructive">*</span>
            </label>
            <select
              id="relationLabel"
              value={relationLabel}
              onChange={(e) => setDraft(current => ({ ...current, relationLabel: e.target.value }))}
              className={fieldClass}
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
                  className={fieldClass}
                />
              </div>
            )}
          </div>
        </div>

        {/* Create Button */}
        <button
          onClick={handleCreate}
          disabled={!fromName || !toName || !relationLabel}
          className="brush-button mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-primary py-4 font-medium text-primary-foreground transition-colors enabled:hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
        >
          {t('创建档案')}
          <ArrowRight className="size-5" strokeWidth={1.6} aria-hidden />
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

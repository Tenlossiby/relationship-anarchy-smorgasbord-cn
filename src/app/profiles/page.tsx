'use client';

import { useLocalParams } from '@/hooks/useLocalParams';
import { detailRoute, localRoute } from '@/lib/privateRoutes';
import { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { Plus, ArrowRight, Download, Trash2, Check } from 'lucide-react';
import { ProfileLetter, ProfileProgress } from '@/components/ProfileArt';
import { useApp } from '@/context/AppContext';
import { BottomNav } from '@/components/BottomNav';
import { cn } from '@/lib/utils';
import { getTotalCards } from '@/data/categories';
import { useLanguage } from '@/context/LanguageContext';
import { LocalizedLoading } from '@/components/LocalizedLoading';

function ProfilesContent() {
  const searchParams = useLocalParams();
  const { profiles, selectedProfiles, toggleProfileSelection, deleteProfile } = useApp();
  const { t, perspective, relation } = useLanguage();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [highlightProfileId, setHighlightProfileId] = useState<string | null>(null);

  // 获取需要高亮的档案ID
  useEffect(() => {
    const highlightId = searchParams.get('highlight');
    if (highlightId) {
      setHighlightProfileId(highlightId);

      // 3秒后移除高亮效果
      const timer = setTimeout(() => {
        setHighlightProfileId(null);
        // 清除URL参数（仅在客户端执行）
        if (typeof window !== 'undefined') {
          window.history.replaceState({}, '', '/profiles');
        }
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  const totalCards = getTotalCards();

  const getCompletedCards = (profileId: string) => {
    const profile = profiles.find(p => p.id === profileId);
    if (!profile) return 0;
    return Object.values(profile.answers).reduce((sum, category) => sum + Object.keys(category.answers).length, 0);
  };

  const canCompare = selectedProfiles.length >= 2;

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-background/90 backdrop-blur-lg border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="font-serif text-xl font-semibold tracking-wide text-foreground">{t('我的档案')}</h1>
          <Link
            href="/profiles/new"
            className="brush-button flex items-center gap-1 px-4 py-2 bg-primary text-primary-foreground rounded-full text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t('新建')}</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {profiles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-7 text-center sm:py-12">
            <ProfileLetter />
            <h2 className="mb-3 font-serif text-2xl font-semibold tracking-widest text-foreground">{t('还没有档案')}</h2>
            <p className="text-sm text-muted-foreground mb-8">
              {t('创建你的第一个关系档案，开始探索之旅')}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <Link
                href="/profiles/new"
                className="brush-button flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Plus className="size-5" strokeWidth={1.6} />
                <span>{t('创建档案')}</span>
              </Link>
              <Link
                href="/profiles/import"
                className="paper-sheet flex items-center justify-center gap-2 rounded-full border border-border bg-card px-6 py-3 font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <Download className="size-5" strokeWidth={1.6} />
                <span>{t('导入已有档案')}</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Import Hint */}
            <Link
              href="/profiles/import"
              className="flex items-center justify-center gap-2 p-3 mb-4 bg-card rounded-xl border border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary transition-colors"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm">{t('导入档案')}</span>
            </Link>

            {/* Profile List */}
            <div className="space-y-3">
              {[...profiles]
                .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                .map((profile) => {
                const isSelected = selectedProfiles.includes(profile.id);
                const completed = getCompletedCards(profile.id);
                const progress = Math.round((completed / totalCards) * 100);
                const isHighlighted = highlightProfileId === profile.id;

                return (
                  <div
                    key={profile.id}
                    className={cn(
                      'paper-sheet relative bg-card rounded-2xl border transition-colors duration-200 overflow-hidden',
                      isSelected
                        ? 'border-primary ring-1 ring-primary'
                        : 'border-border hover:border-primary/60',
                      isHighlighted && 'ring-4 ring-primary/35'
                    )}
                  >
                    {/* Checkbox */}
                    <button
                      aria-label={t('对比选中的档案') + ' ' + profile.name}
                      aria-pressed={isSelected}
                      onClick={() => toggleProfileSelection(profile.id)}
                      className="absolute top-2 left-1.5 z-10 grid size-11 place-items-center rounded-full"
                    >
                      <div className={cn(
                        'size-5 rounded-full border flex items-center justify-center transition-colors',
                        isSelected
                          ? 'bg-primary border-primary'
                          : 'border-input hover:border-primary'
                      )}>
                        {isSelected && <Check className="w-4 h-4 text-primary-foreground" />}
                      </div>
                    </button>

                    {/* Content */}
                    <Link
                      href={detailRoute(profile.id)}
                      className="block px-12 py-4 [overflow-wrap:anywhere] focus-visible:outline-offset-[-3px]"
                    >
                      <div className="flex items-start justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <h3 className="font-serif text-lg font-semibold text-foreground">{profile.name}</h3>
                            {profile.isImported && (
                              <span className="flex items-center gap-1 rounded-full bg-primary/5 px-2 py-1 text-xs text-primary">
                                <Download className="size-3" aria-hidden /> {t('导入')}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {perspective(profile.fromName, profile.toName)} · {relation(profile.relationLabel)}
                          </p>
                          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs tabular-nums text-muted-foreground">
                            <span className="whitespace-nowrap">
                              {completed}/{totalCards}
                            </span>
                            <div className="order-last w-full sm:order-none sm:mx-3 sm:flex-1">
                              <ProfileProgress percent={progress} />
                            </div>
                            <span className="whitespace-nowrap">
                              {new Date(profile.createdAt).toLocaleString('zh-CN', {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="mt-1 ml-3 hidden size-5 shrink-0 text-muted-foreground sm:block" strokeWidth={1.6} />
                      </div>
                    </Link>

                    {/* Delete Button */}
                    <button
                      aria-label={t('删除') + ' ' + profile.name}
                      onClick={(e) => {
                        e.preventDefault();
                        setShowDeleteConfirm(profile.id);
                      }}
                      className="absolute top-2 right-1.5 grid size-11 place-items-center rounded-full text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    {/* Delete Confirmation */}
                    {showDeleteConfirm === profile.id && (
                      <div className="absolute inset-0 z-20 flex flex-wrap items-center justify-center gap-2 overflow-y-auto bg-card p-3">
                        <span className="text-center text-sm text-foreground">{t('确定删除？已导出的文件不会被删除。')}</span>
                        <button
                          onClick={(e) => {
                            e.preventDefault();
                            try {
                              deleteProfile(profile.id);
                            } catch {
                              alert(t('删除未完成，请保留本地数据并检查备份后重试。'));
                            }
                            setShowDeleteConfirm(null);
                          }}
                          className="rounded-full border border-destructive/50 px-4 py-2 text-sm text-destructive hover:bg-destructive/5"
                        >
                          {t('删除')}
                        </button>
                        <button
                          onClick={() => setShowDeleteConfirm(null)}
                          className="rounded-full bg-muted px-4 py-2 text-sm text-foreground"
                        >
                          {t('取消')}
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Compare Button */}
            {canCompare && (
              <button
                onClick={() => {
                  const ids = selectedProfiles.join(',');
                  window.location.assign(localRoute('/compare', { profiles: ids }));
                }}
                className="brush-button w-full mt-6 py-4 bg-primary text-primary-foreground rounded-2xl font-medium hover:bg-primary/90 transition-colors"
              >
                {t('对比选中的档案')}（{selectedProfiles.length} {t('个')}）
              </button>
            )}
          </>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

export default function ProfilesPage() {
  return (
    <Suspense fallback={<LocalizedLoading />}>
      <ProfilesContent />
    </Suspense>
  );
}

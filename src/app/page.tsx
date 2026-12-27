/**
 * 关系安那其主义自助拼盘 (Relationship Anarchy Smörgåsbord)
 *
 * Copyright (c) 2025 Tenlossiby
 * Licensed under MIT License
 */

'use client';

import { localRoute } from '@/lib/privateRoutes';
import { useState } from 'react';
import { ArrowRight, Check, LayoutGrid, List, Shuffle, Sprout } from 'lucide-react';
import { CategoryIcon } from '@/components/CategoryIcon';
import { useTheme, type Edition } from '@/context/ThemeContext';
import { CATEGORIES, getTotalCards } from '@/data/categories';
import { BottomNav } from '@/components/BottomNav';
import { useApp } from '@/context/AppContext';
import { useLanguage } from '@/context/LanguageContext';
import { useSessionState } from '@/hooks/useSessionState';

export default function HomePage() {
  const { edition } = useTheme();
  const [views, setViews] = useState<Partial<Record<Edition, 'grid' | 'list'>>>({});
  const setView = (view: 'grid' | 'list') => setViews(current => ({ ...current, [edition]: view }));
  const layout = views[edition] ?? (edition === 'olive' ? 'list' : 'grid');
  const { profiles } = useApp();
  const { t, tc } = useLanguage();
  const [selectedCategories, setSelectedCategories] = useSessionState<string[]>('ra_explore_selected_categories', []);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories(prev => {
      if (prev.includes(categoryId)) {
        return prev.filter(id => id !== categoryId);
      }
      return [...prev, categoryId];
    });
  };

  const randomSelect = () => {
    const shuffled = [...CATEGORIES];
    for (let i = 0; i < 3; i++) {
      const j = i + Math.floor(Math.random() * (shuffled.length - i));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    setSelectedCategories(shuffled.slice(0, 3).map(c => c.id));
  };

  const startExploration = () => {
    if (selectedCategories.length === 0) {
      alert(t('请至少选择一个类别'));
      return;
    }
    // 如果没有档案，先创建
    if (profiles.length === 0) {
      window.location.assign(localRoute('/profiles/new', { categories: selectedCategories.join(',') }));
    } else {
      // 选择档案进行探索
      window.location.assign(localRoute('/profiles/select', { categories: selectedCategories.join(',') }));
    }
  };

  const totalCards = getTotalCards();
  const localizedCategories = CATEGORIES.map(tc);

  const selectedCards = CATEGORIES.reduce(
    (sum, category) => sum + (selectedCategories.includes(category.id) ? category.cards.length : 0), 0
  );

  return (
    <div className="explorer">
      <BottomNav />
      <main className="explorer-body">
        <div className="invitation">
          <div className="invitation-copy">
            <h1><span>{t('今天，')}</span>{t('你想聊些什么？')}</h1>
            <p className="deck-size">
              <Flourish />
              {CATEGORIES.length} {t('个类别')} <span>·</span> {totalCards} {t('张卡牌')}
              <Flourish />
            </p>
          </div>
        </div>

        <section className="catalog" aria-labelledby="topic-label">
          <div className="catalog-tools">
            <h2 id="topic-label">{t('选择类别')} <small>{t('可多选')}</small></h2>
            <div className="catalog-actions">
              <button type="button" className="shuffle paper-sheet" onClick={randomSelect}>
                <Shuffle size={16} aria-hidden />
                {t('随机抽 3 类')}
              </button>
              <div role="group" aria-label={t('排列方式')} className="view-switch">
                <button type="button" aria-label={t('网格视图')} aria-pressed={layout === 'grid'} onClick={() => setView('grid')}>
                  <LayoutGrid size={17} />
                </button>
                <button type="button" aria-label={t('列表视图')} aria-pressed={layout === 'list'} onClick={() => setView('list')}>
                  <List size={19} />
                </button>
              </div>
            </div>
          </div>
          <div className="topics" data-layout={layout}>
            {localizedCategories.map((category) => {
              const isSelected = selectedCategories.includes(category.id);
              return (
                <button
                  type="button"
                  className="topic paper-sheet"
                  key={category.id}
                  aria-pressed={isSelected}
                  onClick={() => toggleCategory(category.id)}
                >
                  <span className="topic-art">
                    <CategoryIcon id={category.id} />
                  </span>
                  <span className={category.zh.length > 6 ? 'topic-name long' : 'topic-name'}>{category.zh}</span>
                  <span className="topic-size">{category.cards.length} {t('张')}</span>
                  <span className="topic-check" aria-hidden>
                    <svg viewBox="0 0 28 30" className="ink-edge" fill="currentColor">
                      <path d="M14 12C13 5 6 3 3 4Q5 12 14 12M14 12Q14 4 23 1Q24 9 14 12" />
                      <path d="M4 19C3 7 24 6 24 19C24 32 4 32 4 19Z" fill={isSelected ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" />
                    </svg>
                    {isSelected && <Check size={13} strokeWidth={3} />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="selection">
          <div className="selection-inner paper-sheet">
            <div className="selection-summary">
              {selectedCategories.length ? (
                <span className="selection-botany" aria-hidden>
                  {selectedCategories.slice(0, 3).map(id => <CategoryIcon key={id} id={id} />)}
                </span>
              ) : <Sprout aria-hidden strokeWidth={1.6} size={23} />}
              <div role="status" aria-atomic="true">
                {t('已选')} <strong>{selectedCategories.length}</strong> {t('个类别')}
                <span className="selection-size"><span> · </span>{selectedCards} {t('张卡牌')}</span>
              </div>
              {selectedCategories.length > 0 && (
                <button type="button" className="clear" onClick={() => setSelectedCategories([])}>
                  {t('清空')}
                </button>
              )}
            </div>
            <button type="button" className="start brush-button" onClick={startExploration} disabled={!selectedCategories.length}>
              {t('开始探索')} <ArrowRight size={19} strokeWidth={1.75} aria-hidden />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

function Flourish() {
  return (
    <svg viewBox="0 0 60 20" width="60" height="20" className="ink-edge" fill="currentColor" aria-hidden>
      <path d="M2 14Q22 17 56 10M28 14Q33 10 36 6" fill="none" stroke="currentColor" strokeLinecap="round" />
      <path d="M22 15Q13 15 11 7Q19 8 22 15M32 11Q32 3 42 2Q39 10 32 11M36 13Q42 11 49 17Q42 20 36 13" />
      <circle cx="55" cy="10" r="2.6" />
    </svg>
  );
}

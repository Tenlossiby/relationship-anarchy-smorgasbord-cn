'use client';

import { useLanguage } from '@/context/LanguageContext';

export function LocalizedLoading() {
  const { t } = useLanguage();
  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-muted-foreground">
      {t('加载中...')}
    </div>
  );
}

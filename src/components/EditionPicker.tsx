'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Monitor } from 'lucide-react';
import { useTheme, type Edition } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';

const labels: Record<Edition, string> = { paper: '浅枝', olive: '橄榄', night: '夜萤' };

export function EditionPicker() {
  const { t } = useLanguage();
  const { theme, edition, setEdition, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const picker = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const dismiss = (e: PointerEvent) => {
      if (!picker.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismiss);
    return () => document.removeEventListener('pointerdown', dismiss);
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  return (
    <div className="edition-picker" ref={picker}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={e => { if (open && e.key === 'Escape') close(); }}>
      <button type="button" className="edition-trigger" ref={trigger}
        aria-label={t('切换外观') + ' · ' + t(labels[edition])} aria-expanded={open}
        aria-controls={open ? id : undefined} onClick={() => setOpen(!open)}>
        <span className="edition-sample" data-sample={edition} />
        {t(labels[edition])}
        <ChevronDown size={14} aria-hidden />
      </button>
      {open && (
        <div className="edition-menu" role="group" id={id} aria-label={t('界面外观')}>
          <div>{t('界面外观')}</div>
          {(Object.keys(labels) as Edition[]).map(key => (
            <button type="button" key={key} aria-pressed={edition === key}
              onClick={() => { setEdition(key); close(); }}>
              <span className="edition-sample" data-sample={key} />
              {t(labels[key])}
              {edition === key && <Check aria-hidden className="ml-auto" size={17} />}
            </button>
          ))}
          <div role="separator" />
          <button type="button" aria-pressed={theme === 'system'} onClick={() => {
            setTheme(theme !== 'system' ? 'system' : edition === 'night' ? 'dark' : 'light');
            close();
          }}>
            <Monitor size={16} aria-hidden />
            {t('跟随系统')}
            {theme === 'system' && <Check aria-hidden className="ml-auto" size={17} />}
          </button>
        </div>
      )}
    </div>
  );
}

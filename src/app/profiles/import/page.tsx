'use client';

import { detailRoute } from '@/lib/privateRoutes';
import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Upload, Clipboard, ClipboardPaste, FileText, Check } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { parseImportText } from '@/lib/storageV2';
import { parseLegacyExpoExport, parseLegacyV1Export } from '@/lib/legacyMigration';
import { BottomNav } from '@/components/BottomNav';
import { ProfileSprig } from '@/components/ProfileArt';
import { cn } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageContext';

export default function ImportProfilePage() {
  const { importProfile, importLegacyProfile } = useApp();
  const { t, perspective } = useLanguage();
  const fileInputRef = useRef<HTMLInputElement>(null);

  // File contents and pending confirmations belong only to this visit.
  const generation = useRef(0);
  useEffect(() => {
    sessionStorage.removeItem('ra_import_profile_draft');
  }, []);

  const [importDraft, setImportDraft] = useState<{
    importMode: 'clipboard' | 'file';
    clipboardText: string;
    legacyAuthor: string;
    legacySubject: string;
  }>({
    importMode: 'clipboard',
    clipboardText: '',
    legacyAuthor: '',
    legacySubject: '',
  });
  const { importMode, clipboardText, legacyAuthor, legacySubject } = importDraft;
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [preview, setPreview] = useState<{ direction: string; title: string; includesNotes: boolean } | null>(null);
  const [pendingImportText, setPendingImportText] = useState<string | null>(null);
  const [legacyText, setLegacyText] = useState<string | null>(null);
  const [legacyPreview, setLegacyPreview] = useState<{ sourceProfileId: string; itemCount: number } | null>(null);

  const invalidatePreview = () => {
    generation.current += 1;
    setPreview(null);
    setPendingImportText(null);
    setLegacyText(null);
    setLegacyPreview(null);
    setImportStatus('idle');
    setErrorMessage('');
    return generation.current;
  };

  const replaceInput = (importMode: 'clipboard' | 'file', clipboardText = '') => {
    setImportDraft({ importMode, clipboardText, legacyAuthor: '', legacySubject: '' });
    return invalidatePreview();
  };

  const handlePasteFromClipboard = async () => {
    const request = replaceInput('clipboard');
    try {
      const text = await navigator.clipboard.readText();
      if (generation.current === request) replaceInput('clipboard', text);
    } catch {
      if (generation.current !== request) return;
      setImportStatus('error');
      setErrorMessage(t('无法读取剪贴板，请手动粘贴'));
    }
  };

  const handleImportFromText = () => {
    invalidatePreview();
    try {
      generatePreview();
    } catch {
      invalidatePreview();
      setErrorMessage(t('无法解析档案，请检查格式是否正确'));
      setImportStatus('error');
    }
  };

  const generatePreview = () => {
    if (!clipboardText.trim()) {
      setErrorMessage(t('请粘贴档案内容'));
      setImportStatus('error');
      return;
    }

    let parsed;
    try {
      parsed = parseImportText(clipboardText);
      setPreview({ direction: perspective(parsed.profile.direction.author.displayName, parsed.profile.direction.subject.displayName), title: parsed.profile.title, includesNotes: parsed.privacy.includesNotes });
    } catch (error) {
      const legacyV1 = parseLegacyV1Export(clipboardText);
      if (legacyV1) {
        const legacyProfile = legacyV1.profile;
        const includesNotes = (legacyProfile.progress || []).some(category => (category.answers || []).some(answer => Boolean(answer.note?.trim())));
        setPreview({ direction: perspective(legacyProfile.fromName || '', legacyProfile.toName || ''), title: legacyProfile.name || t('旧版关系档案'), includesNotes });
        setPendingImportText(clipboardText);
        setImportStatus('idle');
        setErrorMessage(t('识别到旧版档案。请确认谁填写了它、写的是与谁的关系。导入后会先以只读方式打开。'));
        return;
      }
      if (parseLegacyExpoExport(clipboardText)) {
        setLegacyText(clipboardText);
        setPreview(null);
        setPendingImportText(null);
        setImportStatus('idle');
        setErrorMessage(t('识别到旧 Expo 档案。请先确认谁填写了它、写的是与谁的关系。'));
        return;
      }
      setErrorMessage(t(error instanceof Error ? error.message : '无法解析档案，请检查格式是否正确'));
      setImportStatus('error');
      return;
    }
    setPendingImportText(clipboardText);
    setImportStatus('idle');
    setErrorMessage(t('请检查预览，确认后才会写入本地档案。'));
  };

  const handleConfirmImport = () => {
    if (!pendingImportText || pendingImportText !== clipboardText) return;
    let profile;
    try {
      profile = importProfile(pendingImportText);
    } catch {
      invalidatePreview();
      setErrorMessage(t('这份档案可能已导入过，或无法写入本地存储。'));
      setImportStatus('error');
      return;
    }
    if (profile) {
      replaceInput('clipboard');
      setImportStatus('success');
      setTimeout(() => {
        window.location.assign(detailRoute(profile.id));
      }, 1000);
    } else {
      setErrorMessage(t('这份档案可能已导入过，或无法写入本地存储。'));
      setImportStatus('error');
    }
  };

  const handleLegacyPreview = () => {
    if (!legacyText || !legacyAuthor.trim() || !legacySubject.trim()) { setErrorMessage(t('请先确认谁填写了这份档案，以及写的是与谁的关系。')); setImportStatus('error'); return; }
    const parsed = parseLegacyExpoExport(legacyText);
    if (!parsed) { setErrorMessage(t('旧档案无法读取，请保留原文件并检查格式。')); setImportStatus('error'); return; }
    setLegacyPreview({ sourceProfileId: parsed.sourceProfileId, itemCount: parsed.items.length });
    setImportStatus('idle');
    setErrorMessage(t('预览已生成。确认后才会写入本地档案。'));
  };

  const handleConfirmLegacyImport = () => {
    if (!legacyText || legacyText !== clipboardText || !legacyPreview) return;
    try {
      const profile = importLegacyProfile(legacyText, legacyAuthor, legacySubject);
      if (profile) {
        replaceInput('clipboard');
        setImportStatus('success');
        setTimeout(() => window.location.assign(detailRoute(profile.id)), 500);
        return;
      }
    } catch {
      invalidatePreview();
    }
    setErrorMessage(t('旧档案无法读取，请保留原文件并检查格式。'));
    setImportStatus('error');
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    const request = replaceInput('file');
    if (!file) return;
    try {
      const text = await file.text();
      if (request === generation.current) replaceInput('clipboard', text);
    } catch {
      if (request !== generation.current) return;
      setImportStatus('error');
      setErrorMessage(t('无法解析档案，请检查格式是否正确'));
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
          <h1 className="font-serif text-xl font-semibold tracking-wide text-foreground">{t('导入档案')}</h1>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6 [overflow-wrap:anywhere]">
        {/* Mode Tabs */}
        <div className="mb-5 flex gap-1 rounded-2xl border border-border bg-card p-1">
          <button
            aria-pressed={importMode === 'clipboard'}
            onClick={() => replaceInput('clipboard')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-colors',
              importMode === 'clipboard'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <Clipboard className="size-5" strokeWidth={1.6} />
            <span>{t('从剪贴板')}</span>
          </button>
          <button
            aria-pressed={importMode === 'file'}
            onClick={() => replaceInput('file')}
            className={cn(
              'flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-colors',
              importMode === 'file'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted hover:text-foreground'
            )}
          >
            <FileText className="size-5" strokeWidth={1.6} />
            <span>{t('上传文件')}</span>
          </button>
        </div>

        {importMode === 'clipboard' ? (
          <div className="space-y-4">
            {/* Paste Button */}
            <button
              onClick={handlePasteFromClipboard}
              className="w-full flex items-center justify-center gap-2 py-3 bg-card rounded-xl border border-dashed border-input text-primary hover:border-primary transition-colors"
            >
              <ClipboardPaste className="size-5" strokeWidth={1.6} />
              <span>{t('粘贴剪贴板内容')}</span>
            </button>

            {/* Text Area */}
            <textarea
              value={clipboardText}
              aria-label={t('粘贴剪贴板内容')}
              onChange={(e) => replaceInput('clipboard', e.target.value)}
              placeholder={t('粘贴档案口令...\n\n格式示例：\n---RAS_DATA_START---\neyJwYXJ0bmVyTmFtZSI6Iu...\n---RAS_DATA_END---')}
              className="w-full h-64 px-4 py-3 bg-card text-card-foreground placeholder:text-muted-foreground rounded-xl border border-input focus:border-primary focus:outline-primary transition-colors resize-none text-sm"
            />

            {/* Import Button */}
            <button
              onClick={handleImportFromText}
              disabled={!clipboardText.trim()}
              className="brush-button w-full rounded-2xl bg-primary py-4 font-medium text-primary-foreground transition-colors enabled:hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
            >
              {t('生成导入预览')}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* File Upload Area */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="paper-sheet w-full flex flex-col items-center justify-center py-16 bg-card rounded-xl border border-dashed border-input text-foreground hover:border-primary hover:text-primary transition-colors"
            >
              <Upload className="mb-5 size-10 text-primary" strokeWidth={1.4} />
              <span className="text-sm">{t('点击或拖拽上传 TXT 文件')}</span>
              <span className="text-xs text-muted-foreground mt-1">{t('支持 .txt 格式')}</span>
            </button>
            <input
              ref={fileInputRef}
              onClick={() => replaceInput('file')}
              type="file"
              accept=".txt"
              onChange={handleFileUpload}
              className="hidden"
            />

            {/* Hint */}
            <p className="text-sm text-muted-foreground text-center">
              {t('选择文件后，内容会自动填充到文本框')}
            </p>
          </div>
        )}

        {/* Status Messages */}
        {importStatus === 'success' && (
          <div role="status" className="mt-4 p-4 bg-card border border-primary/40 rounded-xl flex items-center gap-3">
            <Check className="w-5 h-5 text-primary" />
            <span className="text-primary">{t('导入成功！正在跳转...')}</span>
          </div>
        )}

        {importStatus === 'error' && (
          <div role="alert" className="mt-4 p-4 bg-card border border-destructive/40 rounded-xl flex items-center gap-3">
            <span className="text-destructive">{errorMessage}</span>
          </div>
        )}

        {/* Info */}
        <div className="paper-sheet mt-6 rounded-2xl border border-border bg-card p-5">
          <h3 className="mb-3 flex items-center justify-between gap-3 font-serif text-lg font-semibold text-foreground">
            {t('导入说明')}
            <ProfileSprig className="h-8 w-16 rotate-12 opacity-80" />
          </h3>
          <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground">
            <li>• {t('别人分享来的档案会按对方填写时的视角呈现，导入后不能直接改；需要继续填写时，可以创建副本')}</li>
            <li>• {t('支持从剪贴板粘贴或上传 .txt 文件')}</li>
            <li>• {t('文件必须包含 ---RAS_DATA_START--- 和 ---RAS_DATA_END--- 标记')}</li>
            <li>• {t('Base64 只是编码，不是加密；导入前请确认内容来源和隐私边界')}</li>
          </ul>
        </div>
        {preview && (
          <div className="paper-sheet mt-4 space-y-3 rounded-2xl border border-primary/40 bg-card p-5 text-sm text-foreground">
            <p className="font-medium">{t('导入预览')}：{preview.title}</p>
            <p>{t('填写视角')}：{preview.direction}</p>
            <p>{t('包含备注')}：{preview.includesNotes ? t('是') : t('否')}</p>
            <button onClick={handleConfirmImport} className="brush-button w-full rounded-xl bg-primary py-3 font-medium text-primary-foreground hover:bg-primary/90">
              {t('确认并写入只读档案')}
            </button>
          </div>
        )}
        {legacyText && (
          <div className="paper-sheet mt-4 space-y-3 rounded-2xl border border-primary/40 bg-card p-5 text-sm text-foreground">
            <p className="font-medium">{t('这份旧档案需要你确认填写视角')}</p>
            <p>{t('旧文件没有完整记录这层信息，请手动补上：')}</p>
            <input
              value={legacyAuthor}
              onChange={event => { setImportDraft(current => ({ ...current, legacyAuthor: event.target.value })); setLegacyPreview(null); }}
              placeholder={t('谁填写了这份档案？')}
              className="w-full rounded-lg border border-input px-3 py-3 placeholder:text-muted-foreground focus:outline-primary"
            />
            <input
              value={legacySubject}
              onChange={event => { setImportDraft(current => ({ ...current, legacySubject: event.target.value })); setLegacyPreview(null); }}
              placeholder={t('填写的是与谁的关系？')}
              className="w-full rounded-lg border border-input px-3 py-3 placeholder:text-muted-foreground focus:outline-primary"
            />
            <button onClick={handleLegacyPreview} className="w-full rounded-xl border border-primary py-3 font-medium text-primary hover:bg-primary/5">
              {t('查看旧档案预览')}
            </button>
            {legacyPreview && (
              <div className="space-y-2 rounded-lg bg-background p-3">
                <p>{t('来源档案')}：{legacyPreview.sourceProfileId}</p>
                <p>{t('发现条目')}：{legacyPreview.itemCount} {t('条')}</p>
                <button onClick={handleConfirmLegacyImport} className="brush-button w-full rounded-xl bg-primary py-3 font-medium text-primary-foreground hover:bg-primary/90">
                  {t('确认并导入只读档案')}
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

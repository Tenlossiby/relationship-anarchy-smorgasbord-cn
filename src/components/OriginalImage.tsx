'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, Download, Share } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { needsImagePreview } from '@/lib/imagePreview';

const chartPath = '/ra-smorgasbord-cn.png';

function ChartImage({ onError }: { onError?: () => void }) {
  const { t } = useLanguage();
  return (
    <Image
      unoptimized
      width={3600}
      height={3900}
      src={chartPath}
      alt={t('关系安那其主义自助拼盘中文版')}
      className="h-auto w-full [-webkit-touch-callout:default]"
      onError={onError}
    />
  );
}

function SaveImageDialog({ filename, onDismiss }: { filename: string; onDismiss: () => void }) {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    const panel = dialog.current;
    if (!panel || panel.open) return;
    if (panel.showModal) panel.showModal();
    else panel.setAttribute('open', '');
  }, []);

  useEffect(() => {
    if (!navigator.share || !navigator.canShare) return;
    const controller = new AbortController();
    const { signal } = controller;

    // Prepare the file before the tap so share() runs during user activation.
    async function prepareFile() {
      const response = await fetch(chartPath, { signal });
      if (!response.ok) return;
      const blob = await response.blob();
      if (signal.aborted || blob.type !== 'image/png' || !blob.size) return;
      const image = new File([blob], filename, { type: blob.type });
      if (navigator.canShare({ files: [image] })) setFile(image);
    }

    // The displayed image remains available for a long press without Web Share.
    prepareFile().catch(() => {});
    return () => controller.abort();
  }, [filename]);

  async function shareImage() {
    if (!file) return;
    try {
      await navigator.share({ files: [file] });
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) setFile(null);
    }
  }

  return (
    <dialog
      ref={dialog}
      onClose={onDismiss}
      aria-labelledby="save-chart-title"
      aria-describedby="save-chart-help"
      className="paper-sheet fixed inset-0 z-50 m-auto max-h-[85dvh] w-[min(92vw,32rem)] overflow-y-auto overscroll-contain bg-card text-card-foreground backdrop:bg-black/55"
    >
      <div className="sticky top-0 flex items-center justify-between gap-2 border-b border-border bg-card px-4 py-2">
        <button
          type="button"
          className="flex min-h-11 items-center gap-1 pr-3 text-sm font-medium text-primary"
          onClick={() => dialog.current?.close ? dialog.current.close() : onDismiss()}
        >
          <ArrowLeft className="size-4" />{t('返回')}
        </button>
        <h2 id="save-chart-title" className="font-serif font-semibold">{t('保存原图')}</h2>
      </div>
      <div className="space-y-3 p-4">
        {imageError ? (
          <p role="alert" className="text-sm">{t('图片加载失败，请返回后重试。')}</p>
        ) : (
          <ChartImage onError={() => setImageError(true)} />
        )}
        <p id="save-chart-help" className="text-center text-sm text-muted-foreground">
          {!imageError && t('长按图片，选择「存储到照片」。')}
        </p>
        {file && (
          <button
            type="button"
            onClick={shareImage}
            className="brush-button flex min-h-11 w-full items-center justify-center gap-2 bg-primary text-sm font-medium text-primary-foreground"
          >
            <Share className="size-4" />{t('分享或保存图片')}
          </button>
        )}
      </div>
    </dialog>
  );
}

export function OriginalImage() {
  const { t } = useLanguage();
  const [preview, setPreview] = useState(false);
  const filename = `${t('关系安那其主义自助拼盘')}_${t('中文版')}.png`;

  function handleDownloadImage() {
    const link = document.createElement('a');
    if (needsImagePreview(navigator) || !('download' in link)) {
      setPreview(true);
      return;
    }
    link.href = chartPath;
    link.download = filename;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  }

  return (
    <section className="bg-card rounded-2xl p-5 mb-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-medium text-card-foreground">{t('中文版原图')}</h2>
        <button
          type="button"
          onClick={handleDownloadImage}
          className="flex items-center gap-2 px-3 py-1.5 bg-secondary hover:bg-secondary/80 text-secondary-foreground text-sm rounded-lg transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>{t('下载')}</span>
        </button>
      </div>

      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          {t('这是关系安那其主义自助拼盘的完整中文版图表，包含所有 28 个类别的详细内容。你可以下载这张图片用于个人讨论或打印使用。')}
        </p>

        <button
          type="button"
          className="block w-full overflow-hidden rounded-xl bg-secondary"
          aria-label={t('下载中文版原图')}
          onClick={handleDownloadImage}
        >
          <ChartImage />
        </button>

        <p className="text-xs text-muted-foreground text-center">
          {t('点击图片或上方按钮保存原图')}
        </p>
      </div>
      {preview && <SaveImageDialog filename={filename} onDismiss={() => setPreview(false)} />}
    </section>
  );
}

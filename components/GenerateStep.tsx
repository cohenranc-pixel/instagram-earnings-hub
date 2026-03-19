import React, { useState, useCallback } from 'react';
import { InfographicData, Template } from '../types';
import {
  Download,
  RotateCcw,
  Palette,
  ChevronLeft,
  ChevronRight,
  Send,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import InfographicPreview, { slideOrder } from './InfographicPreview';
import CaptionCard from './CaptionCard';
import * as htmlToImage from 'html-to-image';

const USE_N8N_TEST = false;
const WEBHOOK_URL = USE_N8N_TEST
  ? 'https://cohenranc.app.n8n.cloud/webhook-test/5475c1a8-6a47-47fc-85be-0e9e922b1e67'
  : 'https://cohenranc.app.n8n.cloud/webhook/5475c1a8-6a47-47fc-85be-0e9e922b1e67';

const SYSTEM_FONT_STACK =
  'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"';

interface GenerateStepProps {
  data: InfographicData;
  onReset: () => void;
}

const GenerateStep: React.FC<GenerateStepProps> = ({ data, onReset }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSendingCarousel, setIsSendingCarousel] = useState(false);
  const [sendProgress, setSendProgress] = useState({ current: 0, total: slideOrder.length });
  const [sendError, setSendError] = useState<string | null>(null);
  const [isSentSuccessfully, setIsSentSuccessfully] = useState(false);

  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [template, setTemplate] = useState<Template>('hub');
  const [showN8nModal, setShowN8nModal] = useState(false);

  const imageOptions = {
    quality: 0.95,
    pixelRatio: 2.0,
    skipFonts: true,
    style: {
      fontFamily: SYSTEM_FONT_STACK,
      letterSpacing: 'normal',
      textTransform: 'none',
    },
    includeStyleProperties: [
      'font-family', 'font-size', 'font-weight', 'letter-spacing',
      'text-transform', 'line-height', 'text-align', 'display',
      'justify-content', 'align-items', 'gap', 'padding', 'margin',
      'width', 'height', 'color', 'background', 'border-radius', 'box-shadow',
    ],
  };

  const waitForStableSlide = async (node: HTMLElement) => {
    if (document.fonts && (document.fonts as any).ready) {
      await (document.fonts as any).ready;
    }
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const images = Array.from(node.querySelectorAll('img'));
    await Promise.all(
      images.map(async img => {
        if (!img.complete) {
          await new Promise(resolve => {
            img.onload = resolve;
            img.onerror = resolve;
          });
        }
        if (img.decode) {
          try { await img.decode(); } catch {}
        }
      })
    );
    await new Promise(resolve => setTimeout(resolve, 1200));
  };

  const executeN8nSend = async () => {
    setShowN8nModal(false);
    const originalSlideIndex = currentSlideIndex;
    const batchId =
      typeof crypto !== 'undefined' && crypto.randomUUID
        ? crypto.randomUUID()
        : `batch-${Math.random().toString(36).substring(2, 11)}-${Date.now()}`;

    setIsSendingCarousel(true);
    setSendProgress({ current: 0, total: slideOrder.length });
    setSendError(null);
    setIsSentSuccessfully(false);

    try {
      const companySlug = data.companyName.toLowerCase().replace(/\s+/g, '-');

      for (let i = 0; i < slideOrder.length; i++) {
        const slideNum = i + 1;
        const slideType = slideOrder[i];

        setSendProgress(prev => ({ ...prev, current: slideNum }));
        setCurrentSlideIndex(i);
        await new Promise(resolve => setTimeout(resolve, 1500));

        const node = document.getElementById('infographic-preview');
        if (!node) throw new Error(`Preview node not found for slide ${slideNum}`);

        await waitForStableSlide(node);

        const blob = await htmlToImage.toBlob(node, {
          ...imageOptions,
          width: 1080,
          height: 1350,
        });
        if (!blob) throw new Error(`Could not generate image blob for slide ${slideNum}`);

        const fd = new FormData();
        fd.append('data', blob, `infographic-${companySlug}-slide-${slideNum}.png`);
        fd.append('company', data.companyName);
        fd.append('ticker', data.ticker ?? '');
        fd.append('period', data.period);
        fd.append('title', `${data.companyName} Earnings - ${data.period}`);
        fd.append('source', 'The Earning HUB');
        fd.append('slideIndex', slideNum.toString());
        fd.append('slideType', slideType);
        fd.append('totalSlides', slideOrder.length.toString());
        fd.append('batchId', batchId);
        fd.append('timestamp', new Date().toISOString());
        // Also send the caption on the last slide
        if (i === slideOrder.length - 1 && data.caption) {
          const fullCaption = [
            data.caption.hook,
            '',
            ...data.caption.body,
            '',
            data.caption.cta,
            '',
            data.caption.hashtags.join(' '),
          ].join('\n');
          fd.append('caption', fullCaption);
        }

        let success = false;
        let lastError = '';
        const backoffs = [1000, 2000];

        for (let attempt = 0; attempt <= 2; attempt++) {
          if (attempt > 0) await new Promise(r => setTimeout(r, backoffs[attempt - 1]));
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 60000);
          try {
            const response = await fetch(WEBHOOK_URL, {
              method: 'POST',
              body: fd,
              signal: controller.signal,
              mode: 'cors',
              credentials: 'omit',
            });
            clearTimeout(timeout);
            if (response.ok) {
              success = true;
              break;
            } else {
              const text = await response.text();
              lastError = `Status ${response.status}: ${text.substring(0, 150)}`;
            }
          } catch (err: any) {
            clearTimeout(timeout);
            lastError = err.name === 'AbortError' ? 'Timeout' : err.message;
          }
        }

        if (!success) throw new Error(`Failed on slide ${slideNum} (${lastError})`);

        if (i < slideOrder.length - 1) {
          await new Promise(r => setTimeout(r, 5000));
        }
      }

      setIsSentSuccessfully(true);
      setTimeout(() => setIsSentSuccessfully(false), 5000);
    } catch (error: any) {
      setSendError(error.message);
    } finally {
      setCurrentSlideIndex(originalSlideIndex);
      setIsSendingCarousel(false);
    }
  };

  const handleDownload = useCallback(async () => {
    setIsDownloading(true);
    const originalSlideIndex = currentSlideIndex;
    try {
      for (let i = 0; i < slideOrder.length; i++) {
        setCurrentSlideIndex(i);
        await new Promise(resolve => setTimeout(resolve, 1000));
        const node = document.getElementById('infographic-preview');
        if (!node) continue;
        await waitForStableSlide(node);
        const blob = await htmlToImage.toBlob(node, { ...imageOptions, width: 1080, height: 1350 });
        if (!blob) throw new Error('Failed to generate image blob for slide ' + (i + 1));
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.style.display = 'none';
        link.href = url;
        link.download = `slide-${i + 1}-${data.companyName.toLowerCase().replace(/\s+/g, '-')}.png`;
        document.body.appendChild(link);
        link.click();
        setTimeout(() => { document.body.removeChild(link); URL.revokeObjectURL(url); }, 500);
        await new Promise(resolve => setTimeout(resolve, 300));
      }
    } catch (error: any) {
      alert(`Download failed: ${error.message}`);
    } finally {
      setCurrentSlideIndex(originalSlideIndex);
      setIsDownloading(false);
    }
  }, [data.companyName, currentSlideIndex, imageOptions]);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
        alert('Logo file too large. Please use a file under 2MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = event => setLogoUrl(event.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const slideLabels: Record<string, string> = {
    'title': 'Cover',
    'metrics': 'Metrics',
    'highlights': 'Highlights',
    'outlook': 'Outlook',
    'investor-take': 'My Take ⭐',
  };

  const templateOptions: { id: Template; label: string; dot: string }[] = [
    { id: 'hub', label: 'The Earning HUB', dot: '#00C8A0' },
    { id: 'corporate', label: 'Corporate', dot: '#00BFA6' },
    { id: 'dark', label: 'Dark', dot: '#FF9900' },
    { id: 'light', label: 'Light', dot: '#1F2937' },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8 items-start">
      {/* ── n8n Confirm Modal ── */}
      {showN8nModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-sm w-full overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">Post to Instagram</h3>
              <button onClick={() => setShowN8nModal(false)} className="text-gray-400 hover:text-gray-500">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                This will capture and send all {slideOrder.length} slides + caption to your n8n workflow.
              </p>
              <p className="text-xs text-gray-400 mb-6">
                Estimated time: ~{Math.ceil(slideOrder.length * 6)} seconds
              </p>
              <div className="flex flex-col gap-3">
                <button
                  onClick={executeN8nSend}
                  className="w-full inline-flex justify-center items-center px-4 py-3 text-sm font-bold rounded-lg text-white bg-brand-secondary hover:opacity-90 transition-all shadow-md"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Send to n8n
                </button>
                <button
                  onClick={() => setShowN8nModal(false)}
                  className="w-full inline-flex justify-center items-center px-4 py-3 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Left: Preview + Caption ── */}
      <div className="flex-1 flex flex-col items-center gap-6">
        {/* Slide navigation header */}
        <div className="w-full flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-gray-800 dark:text-white">Carousel Preview</h2>
            <span className="px-2 py-0.5 rounded-full bg-brand-secondary/10 text-brand-secondary text-xs font-bold border border-brand-secondary/20">
              {slideLabels[slideOrder[currentSlideIndex]] ?? `Slide ${currentSlideIndex + 1}`}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentSlideIndex(p => (p - 1 + slideOrder.length) % slideOrder.length)}
              className="p-2 rounded-full border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setCurrentSlideIndex(p => (p + 1) % slideOrder.length)}
              className="p-2 rounded-full border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Slide preview */}
        <InfographicPreview
          data={data}
          logoUrl={logoUrl}
          slideType={slideOrder[currentSlideIndex]}
          slideIndex={currentSlideIndex}
          template={template}
        />

        {/* Slide tabs */}
        <div className="mt-2 grid grid-cols-5 gap-2 w-full">
          {slideOrder.map((st, idx) => (
            <button
              key={st}
              onClick={() => setCurrentSlideIndex(idx)}
              className={`text-xs py-2 px-2 rounded-lg border transition-all leading-tight ${
                currentSlideIndex === idx
                  ? 'border-brand-secondary bg-brand-secondary/10 text-brand-secondary font-bold shadow-sm'
                  : 'border-gray-200 dark:border-gray-700 text-gray-500 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              {slideLabels[st] ?? `S${idx + 1}`}
            </button>
          ))}
        </div>

        {/* Caption Card — always visible below carousel */}
        {data.caption && (
          <div className="w-full">
            <CaptionCard
              caption={data.caption}
              companyName={data.companyName}
              ticker={data.ticker ?? ''}
            />
          </div>
        )}
      </div>

      {/* ── Right: Controls ── */}
      <div className="w-full lg:w-80 flex flex-col gap-5">

        {/* Template Selector */}
        <div className="p-5 bg-gray-50 dark:bg-gray-800/40 rounded-xl border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 mb-4">
            <Palette className="h-5 w-5 text-brand-secondary" />
            <h3 className="font-bold text-gray-800 dark:text-white text-sm">Design Style</h3>
          </div>
          <div className="grid grid-cols-1 gap-2">
            {templateOptions.map(t => (
              <button
                key={t.id}
                onClick={() => setTemplate(t.id)}
                className={`flex items-center justify-between p-3 rounded-lg border transition-all ${
                  template === t.id
                    ? 'border-brand-secondary bg-white dark:bg-gray-800 shadow-md ring-1 ring-brand-secondary'
                    : 'border-gray-200 dark:border-gray-700 bg-transparent text-gray-500 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: t.dot }} />
                  <span className="text-sm font-medium">{t.label}</span>
                </div>
                {template === t.id && <CheckCircle2 className="h-4 w-4 text-brand-secondary" />}
              </button>
            ))}
          </div>
        </div>

        {/* Logo Upload */}
        <div className="p-5 bg-gray-50 dark:bg-gray-800/40 rounded-xl border border-gray-100 dark:border-gray-700">
          <h3 className="font-bold text-gray-800 dark:text-white text-sm mb-3">Company Logo</h3>
          <label className="block w-full cursor-pointer">
            <div className="py-3 px-4 rounded-lg border border-dashed border-gray-300 dark:border-gray-600 hover:border-brand-secondary transition-colors text-center text-sm text-gray-500">
              {logoUrl ? '✓ Logo uploaded — click to change' : 'Upload PNG/JPG logo'}
            </div>
            <input
              type="file"
              className="hidden"
              accept="image/png,image/jpeg"
              onChange={handleLogoUpload}
            />
          </label>
          {logoUrl && (
            <button
              onClick={() => setLogoUrl(null)}
              className="mt-2 text-xs text-red-400 hover:text-red-500 w-full text-center"
            >
              Remove logo
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-col gap-3">
          <button
            onClick={handleDownload}
            disabled={isDownloading}
            className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-brand-secondary hover:opacity-90 text-white font-bold rounded-xl transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isDownloading ? (
              <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="h-5 w-5" />
            )}
            {isDownloading ? 'Downloading...' : 'Download All Slides'}
          </button>

          <button
            onClick={() => !isSendingCarousel && setShowN8nModal(true)}
            disabled={isSendingCarousel}
            className="w-full flex items-center justify-center gap-2 py-4 px-6 bg-gray-800 dark:bg-gray-700 hover:opacity-90 text-white font-bold rounded-xl transition-all shadow-md disabled:opacity-50"
          >
            {isSendingCarousel ? (
              <>
                <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {`Sending (${sendProgress.current}/${sendProgress.total})...`}
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                Send to Instagram (n8n)
              </>
            )}
          </button>

          {isSentSuccessfully && (
            <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 rounded-lg text-sm font-medium">
              <CheckCircle2 className="h-5 w-5" />
              {`Sent ${sendProgress.total} slides + caption successfully!`}
            </div>
          )}

          {sendError && (
            <div className="flex flex-col gap-1 p-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-lg text-sm font-medium">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Send Failed
              </div>
              <p className="text-xs opacity-80 pl-7">{sendError}</p>
            </div>
          )}

          <button
            onClick={onReset}
            className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-bold rounded-xl transition-all"
          >
            <RotateCcw className="h-5 w-5" />
            Analyze New Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default GenerateStep;

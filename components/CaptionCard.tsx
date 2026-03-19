import React, { useState } from 'react';
import { InstagramCaption } from '../types';
import { Copy, Check, Hash, ChevronDown, ChevronUp } from 'lucide-react';

interface CaptionCardProps {
  caption: InstagramCaption;
  companyName: string;
  ticker: string;
}

const CaptionCard: React.FC<CaptionCardProps> = ({ caption, companyName, ticker }) => {
  const [copied, setCopied] = useState(false);
  const [showHashtags, setShowHashtags] = useState(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const fullCaption = [
    caption.hook,
    '',
    ...caption.body,
    '',
    caption.cta,
    '',
    caption.hashtags.join(' '),
  ].join('\n');

  const copyToClipboard = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(label);
      if (label === 'full') setCopied(true);
      setTimeout(() => {
        setCopiedSection(null);
        setCopied(false);
      }, 2000);
    } catch {
      // Fallback for older browsers
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedSection(label);
      setTimeout(() => setCopiedSection(null), 2000);
    }
  };

  return (
    <div className="p-5 bg-gray-50 dark:bg-gray-800/40 rounded-xl border border-gray-100 dark:border-gray-700">

      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          {/* Instagram gradient icon */}
          <div className="h-6 w-6 rounded-md flex items-center justify-center"
            style={{ background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)' }}>
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-white fill-current">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
            </svg>
          </div>
          <h3 className="font-bold text-gray-800 dark:text-white">Instagram Caption</h3>
          <span className="text-xs text-gray-400 dark:text-gray-500">· {companyName} {ticker}</span>
        </div>

        {/* Copy full caption button */}
        <button
          onClick={() => copyToClipboard(fullCaption, 'full')}
          className={`flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg font-semibold transition-all ${
            copied
              ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
              : 'bg-brand-secondary/10 text-brand-secondary hover:bg-brand-secondary/20'
          }`}
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Copied!' : 'Copy All'}
        </button>
      </div>

      <div className="space-y-3">

        {/* Hook */}
        <div className="group relative p-4 bg-white dark:bg-gray-800 rounded-xl border-l-4 border-brand-secondary shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <p className="text-[10px] text-gray-400 mb-1.5 font-bold uppercase tracking-widest">
                🎣 Hook — First Line
              </p>
              <p className="text-sm font-bold text-gray-800 dark:text-white leading-snug">
                {caption.hook}
              </p>
            </div>
            <button
              onClick={() => copyToClipboard(caption.hook, 'hook')}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-gray-400 hover:text-brand-secondary"
            >
              {copiedSection === 'hook' ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="group relative p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <p className="text-[10px] text-gray-400 mb-2 font-bold uppercase tracking-widest">
                📊 Key Insights
              </p>
              <div className="space-y-2">
                {caption.body.map((line, i) => (
                  <p key={i} className="text-sm text-gray-700 dark:text-gray-300 leading-snug">
                    {line}
                  </p>
                ))}
              </div>
            </div>
            <button
              onClick={() => copyToClipboard(caption.body.join('\n'), 'body')}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-gray-400 hover:text-brand-secondary"
            >
              {copiedSection === 'body' ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* CTA */}
        <div className="group relative p-4 bg-white dark:bg-gray-800 rounded-xl border-l-4 border-amber-400 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1">
              <p className="text-[10px] text-gray-400 mb-1.5 font-bold uppercase tracking-widest">
                📣 Call to Action
              </p>
              <p className="text-sm text-gray-700 dark:text-gray-300 font-semibold leading-snug">
                {caption.cta}
              </p>
            </div>
            <button
              onClick={() => copyToClipboard(caption.cta, 'cta')}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-gray-400 hover:text-brand-secondary"
            >
              {copiedSection === 'cta' ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>

        {/* Hashtags Toggle */}
        <button
          onClick={() => setShowHashtags(!showHashtags)}
          className="w-full flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 hover:text-brand-secondary px-2 py-1 transition-colors"
        >
          <span className="flex items-center gap-1.5">
            <Hash className="h-4 w-4" />
            {caption.hashtags.length} hashtags
          </span>
          {showHashtags ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {showHashtags && (
          <div className="group relative p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
            <div className="flex items-start justify-between gap-2">
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed flex-1">
                {caption.hashtags.join(' ')}
              </p>
              <button
                onClick={() => copyToClipboard(caption.hashtags.join(' '), 'hashtags')}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-gray-400 hover:text-brand-secondary flex-shrink-0"
              >
                {copiedSection === 'hashtags' ? <Check className="h-3.5 w-3.5 text-green-500" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CaptionCard;

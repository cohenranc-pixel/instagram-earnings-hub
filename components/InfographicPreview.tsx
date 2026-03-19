import React from 'react';
import { InfographicData, SlideType, Template } from '../types';
import { ICON_MAP } from '../constants';
import { TrendingUp, TrendingDown, Minus, ChevronRight, ShieldAlert, Sparkles } from 'lucide-react';

interface InfographicPreviewProps {
  data: InfographicData;
  logoUrl?: string | null;
  slideType: SlideType;
  slideIndex: number;
  template: Template;
}

const SYSTEM_FONT_STACK = 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji"';

// ─── Theme Definitions ────────────────────────────────────────────────────────

const themes = {
  light: {
    bg: '#FFFFFF',
    text: '#1F2937',
    primary: '#1F2937',
    secondary: '#FF9900',
    cardBg: '#F3F4F6',
    cardText: '#1F2937',
    cardShadow: '0 4px 6px rgba(0,0,0,0.05)',
    iconColorOnSecondary: '#FFFFFF',
    isDark: false,
    accentMuted: 'rgba(255,153,0,0.12)',
  },
  dark: {
    bg: '#1F2937',
    text: '#F9FAFB',
    primary: '#FFFFFF',
    secondary: '#FF9900',
    cardBg: '#374151',
    cardText: '#F9FAFB',
    cardShadow: '0 4px 6px rgba(0,0,0,0.2)',
    iconColorOnSecondary: '#1F2937',
    isDark: true,
    accentMuted: 'rgba(255,153,0,0.15)',
  },
  corporate: {
    bg: '#0A2540',
    text: '#FFFFFF',
    primary: '#FFFFFF',
    secondary: '#00BFA6',
    cardBg: 'rgba(255,255,255,0.1)',
    cardText: '#FFFFFF',
    cardShadow: '0 4px 6px rgba(0,0,0,0.2)',
    iconColorOnSecondary: '#0A2540',
    isDark: true,
    accentMuted: 'rgba(0,191,166,0.15)',
  },
  hub: {
    bg: '#0A1628',
    text: '#FFFFFF',
    primary: '#FFFFFF',
    secondary: '#00C8A0',
    cardBg: 'rgba(255,255,255,0.07)',
    cardText: '#FFFFFF',
    cardShadow: '0 4px 16px rgba(0,0,0,0.3)',
    iconColorOnSecondary: '#0A1628',
    isDark: true,
    accentMuted: 'rgba(0,200,160,0.12)',
  },
};

// ─── Slide Title Map ──────────────────────────────────────────────────────────

const slideTitles: Record<SlideType, string> = {
  title: 'Earnings Report',
  metrics: 'Key Metrics',
  highlights: 'Business Highlights',
  outlook: 'Forecast & Guidance',
  'investor-take': "The Earning HUB · My Take",
};

// ─── Main Component ───────────────────────────────────────────────────────────

const InfographicPreview: React.FC<InfographicPreviewProps> = ({
  data,
  logoUrl,
  slideType,
  slideIndex,
  template,
}) => {
  const styles = themes[template] ?? themes.hub;
  const { metrics, highlights, outlookDrivers, investorTake } = data;

  // ─── Sentiment Config ───────────────────────────────────────────────────────
  const sentimentConfig = {
    bullish: {
      label: '🟢  BULLISH',
      color: '#10B981',
      bgColor: 'rgba(16,185,129,0.15)',
      borderColor: 'rgba(16,185,129,0.4)',
    },
    bearish: {
      label: '🔴  BEARISH',
      color: '#EF4444',
      bgColor: 'rgba(239,68,68,0.15)',
      borderColor: 'rgba(239,68,68,0.4)',
    },
    neutral: {
      label: '🟡  NEUTRAL',
      color: '#F59E0B',
      bgColor: 'rgba(245,158,11,0.15)',
      borderColor: 'rgba(245,158,11,0.4)',
    },
  };

  const sentiment = sentimentConfig[investorTake?.sentiment ?? 'neutral'];

  // ─── Metric Renderer ────────────────────────────────────────────────────────
  const renderMetric = (metric: { label: string; value: string; change?: string }) => {
    const getChangeStyle = (change: string) => {
      if (change.startsWith('+')) return { color: '#10B981', Icon: TrendingUp };
      if (change.startsWith('-')) return { color: '#EF4444', Icon: TrendingDown };
      return { color: styles.cardText, Icon: Minus };
    };

    return (
      <div
        key={metric.label}
        style={{ backgroundColor: styles.cardBg, color: styles.cardText, boxShadow: styles.cardShadow }}
        className="flex flex-col items-center justify-center p-6 text-center rounded-2xl"
      >
        <p className="text-[22px] font-semibold opacity-60 leading-tight uppercase tracking-widest">
          {metric.label}
        </p>
        <p
          className="text-[58px] font-black mt-2 leading-none"
          style={{ color: styles.secondary }}
        >
          {metric.value}
        </p>
        {metric.change && (() => {
          const { color, Icon } = getChangeStyle(metric.change);
          return (
            <p className="text-[26px] font-bold flex items-center gap-1 mt-1" style={{ color }}>
              <Icon size={24} />
              {metric.change}
            </p>
          );
        })()}
      </div>
    );
  };

  // ─── Highlight Renderer ─────────────────────────────────────────────────────
  const renderHighlight = (h: { title: string; description: string; icon: string }) => {
    const Icon = ICON_MAP[h.icon] || ICON_MAP.default;
    return (
      <div key={h.title} className="flex items-start text-left gap-8">
        <div
          className="flex-shrink-0 flex items-center justify-center h-20 w-20 rounded-full mt-1"
          style={{ backgroundColor: styles.secondary }}
        >
          <Icon size={40} style={{ color: styles.iconColorOnSecondary }} />
        </div>
        <div>
          <h3 className="text-4xl font-black leading-snug">{h.title}</h3>
          <p className="text-[28px] mt-2 opacity-70 leading-tight">{h.description}</p>
        </div>
      </div>
    );
  };

  // ─── Slide Content ──────────────────────────────────────────────────────────
  const renderSlideContent = () => {
    switch (slideType) {

      // ── Slide 1: Title ──────────────────────────────────────────────────────
      case 'title':
        return (
          <div className="flex-grow flex flex-col items-center justify-center text-center px-12 pb-6">
            {/* Ticker Badge */}
            <div
              className="inline-block px-8 py-3 rounded-full text-[26px] font-black uppercase mb-10"
              style={{
                backgroundColor: styles.accentMuted,
                color: styles.secondary,
                border: `2px solid ${styles.secondary}33`,
                letterSpacing: '0.15em',
              }}
            >
              {data.ticker} · {data.period}
            </div>

            {/* Headline */}
            <h1
              className="text-[84px] font-black leading-[1.05] tracking-tight"
              style={{
                color: styles.secondary,
                textShadow: styles.isDark ? '0 6px 12px rgba(0,0,0,0.35)' : 'none',
                letterSpacing: '-0.04em',
              }}
            >
              {data.headline} {data.headlineEmoji}
            </h1>

            {/* Divider */}
            <div
              className="w-32 h-1 rounded-full mt-10 mb-8"
              style={{ backgroundColor: styles.secondary, opacity: 0.5 }}
            />

            {/* Company name */}
            <p
              className="text-[38px] font-bold opacity-60 uppercase"
              style={{ letterSpacing: '0.25em' }}
            >
              {data.companyName}
            </p>
          </div>
        );

      // ── Slide 2: Metrics ────────────────────────────────────────────────────
      case 'metrics':
        return (
          <div className="flex-grow flex flex-col justify-center py-8">
            <div className="w-full grid grid-cols-2 gap-8">
              {metrics.slice(0, 6).map(renderMetric)}
            </div>
          </div>
        );

      // ── Slide 3: Highlights ─────────────────────────────────────────────────
      case 'highlights':
        return (
          <div className="flex-grow flex flex-col justify-center py-10 space-y-12">
            {highlights.slice(0, 3).map(renderHighlight)}
          </div>
        );

      // ── Slide 4: Outlook ────────────────────────────────────────────────────
      case 'outlook':
        return (
          <div className="flex-grow flex flex-col items-center justify-center text-center p-12">
            <h2
              className="text-[58px] font-black leading-tight mb-12"
              style={{ textShadow: styles.isDark ? '0 3px 6px rgba(0,0,0,0.2)' : 'none' }}
            >
              {data.outlook}
            </h2>
            <div className="w-2/3 border-t-2 mb-10" style={{ borderColor: `${styles.secondary}44` }} />
            <ul className="text-[34px] opacity-90 space-y-6 text-left w-full max-w-[800px]">
              {outlookDrivers.slice(0, 3).map(driver => (
                <li key={driver} className="flex items-start gap-4">
                  <ChevronRight
                    size={36}
                    className="mt-1 flex-shrink-0"
                    style={{ color: styles.secondary }}
                  />
                  <span className="font-semibold leading-snug">{driver}</span>
                </li>
              ))}
            </ul>
          </div>
        );

      // ── Slide 5: Investor's Take ────────────────────────────────────────────
      case 'investor-take':
        return (
          <div className="flex-grow flex flex-col justify-center px-12 py-8 gap-10">

            {/* Sentiment Badge */}
            <div
              className="inline-flex items-center self-start px-10 py-4 rounded-2xl text-[36px] font-black tracking-wide"
              style={{
                backgroundColor: sentiment.bgColor,
                color: sentiment.color,
                border: `2px solid ${sentiment.borderColor}`,
              }}
            >
              {sentiment.label}
            </div>

            {/* Key Takeaway */}
            <div
              className="p-8 rounded-3xl"
              style={{
                background: `linear-gradient(135deg, ${styles.accentMuted}, transparent)`,
                border: `1.5px solid ${styles.secondary}33`,
              }}
            >
              <p
                className="text-[40px] font-black leading-tight italic"
                style={{ color: styles.primary }}
              >
                "{investorTake?.keyTakeaway}"
              </p>
            </div>

            {/* Two-column: Opportunities + Risks */}
            <div className="grid grid-cols-2 gap-8">
              {/* Opportunities */}
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <Sparkles size={32} style={{ color: '#10B981' }} />
                  <p className="text-[26px] font-black uppercase tracking-wider opacity-70">
                    Opportunities
                  </p>
                </div>
                <ul className="space-y-4">
                  {(investorTake?.opportunities ?? []).map((opp, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        className="text-[22px] font-bold mt-0.5 flex-shrink-0"
                        style={{ color: '#10B981' }}
                      >→</span>
                      <span className="text-[26px] leading-snug font-semibold">{opp}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Risks */}
              <div>
                <div className="flex items-center gap-3 mb-5">
                  <ShieldAlert size={32} style={{ color: '#F59E0B' }} />
                  <p className="text-[26px] font-black uppercase tracking-wider opacity-70">
                    Watch Out
                  </p>
                </div>
                <ul className="space-y-4">
                  {(investorTake?.riskFactors ?? []).map((risk, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <span
                        className="text-[22px] font-bold mt-0.5 flex-shrink-0"
                        style={{ color: '#F59E0B' }}
                      >⚠</span>
                      <span className="text-[26px] leading-snug font-semibold">{risk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Community Question */}
            <div
              className="p-7 rounded-2xl text-center"
              style={{
                backgroundColor: styles.cardBg,
                border: `1.5px solid ${styles.secondary}44`,
              }}
            >
              <p className="text-[32px] font-black" style={{ color: styles.secondary }}>
                💬 {investorTake?.communityQuestion}
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // ─── Hub Brand Header ────────────────────────────────────────────────────────
  const renderLogoArea = () => {
    if (logoUrl) {
      return (
        <img
          src={logoUrl}
          alt="Company Logo"
          className="h-36 w-72 object-contain object-left"
        />
      );
    }
    if (template === 'hub') {
      return (
        <div className="flex flex-col justify-center">
          <p
            className="text-[28px] font-black leading-none"
            style={{ color: styles.secondary, letterSpacing: '-0.02em' }}
          >
            THE EARNING HUB
          </p>
          <p className="text-[20px] opacity-40 font-semibold mt-1" style={{ letterSpacing: '0.05em' }}>
            @theearningshub
          </p>
        </div>
      );
    }
    return (
      <div
        className="h-36 w-72 rounded-[16px] flex items-center justify-center"
        style={{ backgroundColor: `${styles.secondary}18` }}
      >
        <span
          className="text-xl font-bold opacity-30 uppercase"
          style={{ letterSpacing: '-0.02em' }}
        >
          Logo Here
        </span>
      </div>
    );
  };

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="origin-top transform scale-[0.32] sm:scale-[0.38] h-[440px] sm:h-[520px]">
      <div
        id="infographic-preview"
        className="relative w-[1080px] h-[1350px] shadow-2xl rounded-[40px] overflow-hidden"
        style={{ background: styles.bg, color: styles.text, fontFamily: SYSTEM_FONT_STACK }}
      >
        {/* Subtle background grid for hub/corporate templates */}
        {styles.isDark && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `radial-gradient(circle at 80% 20%, ${styles.secondary}0A 0%, transparent 60%)`,
            }}
          />
        )}

        <div
          className="p-16 pb-28 flex flex-col h-full relative"
          style={{ fontFamily: SYSTEM_FONT_STACK }}
        >
          {/* ── Header ── */}
          <header className="flex items-center justify-between flex-shrink-0 mb-10">
            <div className="w-80 flex justify-start">
              {renderLogoArea()}
            </div>
            <div className="flex flex-col items-end gap-2">
              <h2
                className="text-[24px] font-black opacity-40 uppercase"
                style={{ letterSpacing: '0.25em' }}
              >
                {slideTitles[slideType]}
              </h2>
              <div
                className="h-1 w-16 rounded-full"
                style={{ backgroundColor: styles.secondary, opacity: 0.5 }}
              />
              <p
                className="text-[20px] font-black uppercase"
                style={{ color: styles.secondary, letterSpacing: '0.15em', opacity: 0.8 }}
              >
                {data.ticker} · {data.period}
              </p>
            </div>
          </header>

          {/* ── Dynamic Slide Content ── */}
          {renderSlideContent()}

          {/* ── Footer ── */}
          <footer
            className="absolute bottom-14 left-0 right-0 flex items-center justify-center px-16"
            style={{ position: 'absolute', bottom: '56px', left: 0, right: 0, paddingLeft: '64px', paddingRight: '64px' }}
          >
            <div
              className="w-full border-t absolute bottom-full left-0"
              style={{ borderColor: `${styles.secondary}22` }}
            />
            <p
              className="text-[22px] font-black uppercase text-center leading-none"
              style={{ letterSpacing: '0.35em', opacity: 0.45 }}
            >
              Follow{' '}
              <span style={{ color: styles.secondary, opacity: 1 }}>
                @theearningshub
              </span>{' '}
              for daily insights
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export const slideOrder: SlideType[] = ['title', 'metrics', 'highlights', 'outlook', 'investor-take'];

export default InfographicPreview;

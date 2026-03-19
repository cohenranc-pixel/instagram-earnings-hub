export enum AppState {
  UPLOAD = 'UPLOAD',
  ANALYZING = 'ANALYZING',
  GENERATE = 'GENERATE',
}

export type Template = 'light' | 'dark' | 'corporate' | 'hub';
export type SlideType = 'title' | 'metrics' | 'highlights' | 'outlook' | 'investor-take';

export interface Metric {
  label: string;
  value: string;
  change?: string;
}

export interface Highlight {
  title: string;
  description: string;
  icon: string;
}

export interface InvestorTake {
  sentiment: 'bullish' | 'bearish' | 'neutral';
  keyTakeaway: string;
  opportunities: string[];
  riskFactors: string[];
  communityQuestion: string;
}

export interface InstagramCaption {
  hook: string;
  body: string[];
  cta: string;
  hashtags: string[];
}

export interface InfographicData {
  companyName: string;
  ticker: string;
  period: string;
  headline: string;
  headlineEmoji: string;
  metrics: Metric[];
  highlights: Highlight[];
  outlook: string;
  outlookDrivers: string[];
  investorTake: InvestorTake;
  caption: InstagramCaption;
  colors: {
    primary: string;
    secondary: string;
    text: string;
    background: string;
  };
}

export interface EarningsEntry {
  symbol: string;
  name: string;
  date: string;
  eps?: string;
  epsEstimated?: string;
  revenue?: string;
  revenueEstimated?: string;
  time?: string;
}

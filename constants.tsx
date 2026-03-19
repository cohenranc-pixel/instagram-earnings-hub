import React from 'react';
import { AppState } from './types';
import { Cloud, Cpu, Briefcase, TrendingUp, Lightbulb, Zap, LucideProps } from 'lucide-react';

export const APP_TITLE = 'The Earning HUB — Content Studio';

export const STEPS = [
  { id: AppState.UPLOAD, name: 'Upload' },
  { id: AppState.ANALYZING, name: 'Analyze' },
  { id: AppState.GENERATE, name: 'Generate' },
];

export const ICON_MAP: { [key: string]: React.FC<LucideProps> } = {
  cloud: Cloud,
  cpu: Cpu,
  briefcase: Briefcase,
  'trending-up': TrendingUp,
  lightbulb: Lightbulb,
  zap: Zap,
  default: Briefcase,
};

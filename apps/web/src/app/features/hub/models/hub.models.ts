import {
  GrammaticalRole,
  PronunciationSystem,
} from '../../guided-reader/models/guided-reader.models';

export type DailyStepStatus = 'completed' | 'active' | 'upcoming';

export interface DailyStep {
  id: string;
  order: number;
  title: string;
  description: string;
  durationLabel: string;
  status: DailyStepStatus;
  route: string;
  ctaLabel?: string;
}

export interface PreviewWordToken {
  id: string;
  surface: string;
  role?: GrammaticalRole;
  lemmaDisplay?: string;
  grammarLabel?: string;
}

export interface HubReadingPreview {
  title: string;
  coveragePercent: number;
  translationPt: string;
  tokens: PreviewWordToken[];
  defaultSelectedWordId: string;
}

export interface HubMetrics {
  streakDays: number;
  xpTotal: number;
  xpToday: number;
  minutesDoneToday: number;
  minutesGoalToday: number;
  ntReachPercent: number;
  knownCoreWords: number;
  totalCoreWords: number;
  dueReviewCount: number;
  unlockedShortPassages: number;
  patternDiscoveryText: string;
}

export interface HubRecentWord {
  id: string;
  greek: string;
  audioUrl?: Partial<Record<PronunciationSystem, string>>;
}

export interface HubDashboardData {
  heroTitle: string;
  dailySteps: DailyStep[];
  readingPreview: HubReadingPreview;
  metrics: HubMetrics;
  recentWords: HubRecentWord[];
}

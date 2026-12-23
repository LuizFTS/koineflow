import {
  FamiliarityLevel,
  PronunciationSystem,
  TransliterationValue,
} from '../../guided-reader/models/guided-reader.models';

/** Mirrors FSRS card scheduling metadata returned by the backend. */
export interface FsrsCardState {
  state: 'new' | 'learning' | 'review' | 'relearning';
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  scheduledDays: number;
  dueAt: string;
}

export interface ReviewSentenceSegment {
  text: string;
  trailing?: string;
  isTarget?: boolean;
  transliteration?: TransliterationValue;
}

export interface ReviewIntervalPreview {
  rating: FamiliarityLevel;
  label: string;
  hint: string;
  intervalLabel: string;
}

export interface ReviewCard {
  id: string;
  lexiconId: string;
  sourceReference: string;
  sourceTag: string;
  rootLemma: string;
  rootTransliteration?: TransliterationValue;
  sentenceSegments: ReviewSentenceSegment[];
  translationPt: string;
  quickTip: string;
  quickTipHighlightGreek?: string;
  xpReward: number;
  audioUrl?: Partial<Record<PronunciationSystem, string>>;
  fsrs: FsrsCardState;
  /** Precomputed next-interval labels from FSRS backend (fallback defaults used if omitted). */
  intervalPreviews?: Partial<Record<FamiliarityLevel, string>>;
}

export interface ReviewSession {
  id: string;
  stepLabel: string;
  subtitle: string;
  backLabel?: string;
  initialXp: number;
  initialStepIndex?: number;
  /** Total cards in the daily FSRS queue (can exceed mock array length if paginated). */
  totalDueCount?: number;
  cards: ReviewCard[];
}

export interface ReviewResultEvent {
  sessionId: string;
  cardId: string;
  lexiconId: string;
  rating: FamiliarityLevel;
  xpAwarded: number;
  timestamp: string;
}

export const FSRS_RATING_OPTIONS: readonly ReviewIntervalPreview[] = [
  { rating: 1, label: 'Rever logo', hint: 'Ainda não lembrei', intervalLabel: '< 10 min' },
  { rating: 2, label: 'Foi difícil', hint: 'Quase lembrei', intervalLabel: '1 dia' },
  { rating: 3, label: 'Lembrei bem', hint: 'No ritmo certo', intervalLabel: '4 dias' },
  { rating: 4, label: 'Muito fácil', hint: 'Dominada', intervalLabel: '10 dias' },
];

import {
  GrammaticalRole,
  PronunciationSystem,
  TransliterationValue,
} from '../../guided-reader/models/guided-reader.models';

export interface WarmupSentenceToken {
  text: string;
  trailing?: string;
  role?: GrammaticalRole;
  transliteration?: TransliterationValue;
}

export interface WarmupOption {
  id: string;
  icon: string;
  iconTone?: 'primary' | 'amber' | 'secondary' | 'muted';
  labelGreek: string;
  transliteration?: TransliterationValue;
  isCorrect: boolean;
}

export interface WarmupFeedback {
  correctTitle: string;
  correctDetail: string;
  wrongTitle: string;
  wrongDetail: string;
}

export interface WarmupExercise {
  id: string;
  stepLabel: string;
  subtitle: string;
  imageUrl?: string;
  imageAlt?: string;
  sentenceTokens: WarmupSentenceToken[];
  visualHintPt: string;
  questionLabel: string;
  questionGreek: string;
  questionTransliteration?: TransliterationValue;
  options: WarmupOption[];
  feedback: WarmupFeedback;
  xpReward: number;
  audioUrl?: Partial<Record<PronunciationSystem, string>>;
}

export interface WarmupSession {
  id: string;
  title: string;
  backLabel?: string;
  completeCtaLabel?: string;
  initialXp: number;
  /** Zero-based index of the exercise to display first (e.g. 3 for "4 de 6"). */
  initialStepIndex?: number;
  exercises: WarmupExercise[];
}

export interface WarmupAnswerEvent {
  sessionId: string;
  exerciseId: string;
  optionId: string;
  isCorrect: boolean;
  xpAwarded: number;
  timestamp: string;
}

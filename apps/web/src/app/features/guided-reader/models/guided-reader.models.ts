export type GrammaticalRole = 'noun' | 'verb' | 'other';

export type PronunciationSystem = 'koine' | 'erasmian';

export type PlaybackSpeed = 0.8 | 1.0;

/**
 * Student self-reported familiarity level aligned with FSRS 4-grade scale:
 * 1 = Nova / Não conheço (Again)
 * 2 = Difícil / Pouco familiar (Hard)
 * 3 = Familiar / Reconheço (Good)
 * 4 = Dominada / Sei bem (Easy)
 */
export type FamiliarityLevel = 1 | 2 | 3 | 4;

export type TransliterationValue = string | Partial<Record<PronunciationSystem, string>>;

export interface FamiliarityRatingEvent {
  lexiconId: string;
  level: FamiliarityLevel;
  verseReference: string;
  contextGreek: string;
  timestamp: string;
}

export interface LexiconEntry {
  /** Unique key referenced by tokens inside the lesson. */
  id: string;
  /** Dictionary/display form shown in Layer 1 (e.g. "ὁ λόγος", "εἰμί → ἦν"). */
  lemmaDisplay: string;
  /** Optional transliteration of the lemma (supports per-pronunciation variants). */
  lemmaTransliteration?: TransliterationValue;
  /** Grammatical category used for visual attention cues. */
  role: GrammaticalRole;
  /** Layer 1: short intuitive clue without full grammatical jargon. */
  intuitiveClue: string;
  /** Layer 2: contextual Portuguese translation (hidden by default). */
  translationPt: string;
  /** Layer 2: brief, friendly grammatical note explaining function in context. */
  grammarNote: string;
  /** Optional pronunciation audio URLs from backend. */
  audioUrl?: Partial<Record<PronunciationSystem, string>>;
}

export interface GuidedReadingToken {
  /** Surface Greek form exactly as rendered in the passage. */
  surface: string;
  /** Optional trailing punctuation attached to the token (e.g. ",", ".", "·"). */
  trailing?: string;
  /** Lexicon entry ID making this token inspectable in context. */
  lexiconId: string;
  /** Surface-form transliteration (supports Koinê / Erasmian variants). */
  transliteration?: TransliterationValue;
  /** Optional grammatical role override for color highlighting. */
  role?: GrammaticalRole;
}

export interface GuidedReadingVerse {
  /** Verse number displayed as superscript. */
  number: number;
  /** Human-readable reference shown in the audio bar (e.g. "João 1:1"). */
  reference: string;
  /** Audio start timestamp in seconds. */
  audioStartSeconds: number;
  /** Audio end timestamp in seconds. */
  audioEndSeconds: number;
  /** Optional Portuguese translation of the verse shown in Layer 2 context. */
  translationPt?: string;
  /** Ordered tokens composing the verse. */
  tokens: GuidedReadingToken[];
}

export interface GuidedReadingParagraph {
  id: string;
  /** Verses grouped in this paragraph block. */
  verses: GuidedReadingVerse[];
}

export interface LessonAudioConfig {
  /** Total duration of the passage narration in seconds. */
  totalDurationSeconds: number;
  /** Optional real audio URLs provided by backend. */
  urls?: Partial<Record<PronunciationSystem, string>>;
  /** Normalized bar heights (0..1) for the waveform timeline. */
  waveformPeaks: number[];
}

export interface GuidedReadingLesson {
  id: string;
  stepLabel: string;
  title: string;
  bookLabel: string;
  passageTitle: string;
  reference: string;
  /** Baseline lexical coverage provided by backend (recomputed live as ratings change). */
  lexicalCoveragePercent: number;
  audio: LessonAudioConfig;
  paragraphs: GuidedReadingParagraph[];
  lexicon: Record<string, LexiconEntry>;
  /**
   * Optional per-student initial familiarity state returned by backend.
   * Any lexicon ID present in `unknownLexiconIds` (or rated level 1) is highlighted in amber.
   */
  initialFamiliarity?: Record<string, FamiliarityLevel>;
  /** Lexicon IDs flagged by the backend as new/unknown to the current student. */
  unknownLexiconIds?: string[];
  backLabel?: string;
  completeCtaLabel?: string;
  footerHint?: string;
}

export interface FamiliarityOption {
  level: FamiliarityLevel;
  label: string;
  shortHint: string;
}

export const FAMILIARITY_OPTIONS: readonly FamiliarityOption[] = [
  { level: 1, label: 'Não sei', shortHint: 'Nova palavra' },
  { level: 2, label: 'Difícil', shortHint: 'Pouco familiar' },
  { level: 3, label: 'Familiar', shortHint: 'Reconheço' },
  { level: 4, label: 'Dominada', shortHint: 'Sei bem' },
];

export function resolveTransliteration(
  value: TransliterationValue | undefined,
  system: PronunciationSystem,
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[system] ?? value.koine ?? value.erasmian ?? '';
}

import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import {
  FamiliarityLevel,
  FamiliarityRatingEvent,
  GuidedReadingLesson,
  GuidedReadingToken,
  GuidedReadingVerse,
  LexiconEntry,
  PlaybackSpeed,
  PronunciationSystem,
  resolveTransliteration,
} from '../../models/guided-reader.models';
import { ReaderAudioBarComponent } from '../reader-audio-bar/reader-audio-bar.component';
import { WordInspectorModalComponent } from '../word-inspector-modal/word-inspector-modal.component';

interface SelectedWordRef {
  verseNumber: number;
  tokenIndex: number;
  lexiconId: string;
}

@Component({
  selector: 'app-guided-reader-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReaderAudioBarComponent, WordInspectorModalComponent],
  template: `
    <div class="reader-shell">
      <header class="reader-header">
        <div class="reader-header-inner">
          <div class="reader-header-left">
            <button type="button" class="reader-back-btn" (click)="backClicked.emit()">
              <span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>
              <span class="text-label-lg">{{ lesson().backLabel ?? 'Hoje' }}</span>
            </button>
            <span class="reader-divider" aria-hidden="true">|</span>
            <h1 class="text-title-md reader-title">
              {{ lesson().stepLabel }} · {{ lesson().title }}
            </h1>
          </div>

          <div class="reader-header-controls">
            <span class="kf-chip kf-chip--success reader-coverage">
              <span class="material-symbols-outlined" aria-hidden="true">verified</span>
              Cobertura: {{ lexicalCoveragePercent() }}% conhecida
            </span>

            <button
              type="button"
              class="kf-chip kf-chip--action reader-toggle"
              [class.kf-chip--primary]="grammarColorsEnabled()"
              [class.reader-toggle--active]="grammarColorsEnabled()"
              [attr.aria-pressed]="grammarColorsEnabled()"
              (click)="toggleGrammarColors()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">palette</span>
              <span>Cores Gramaticais: {{ grammarColorsEnabled() ? 'ON' : 'OFF' }}</span>
            </button>

            <button
              type="button"
              class="kf-chip kf-chip--action reader-toggle"
              [class.kf-chip--primary]="showTransliteration()"
              [class.reader-toggle--active]="showTransliteration()"
              [class.kf-chip--input]="!showTransliteration()"
              [attr.aria-pressed]="showTransliteration()"
              (click)="toggleTransliteration()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">translate</span>
              <span>Transliteração: {{ showTransliteration() ? 'ON' : 'OFF' }}</span>
            </button>

            <button
              type="button"
              class="kf-chip kf-chip--action kf-chip--input reader-toggle"
              (click)="togglePronunciation()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">record_voice_over</span>
              <span> Pronúncia: {{ pronunciation() === 'koine' ? 'Koinê' : 'Erasmiana' }} </span>
            </button>
          </div>
        </div>
      </header>

      <main class="reader-main">
        <div class="kf-reading-container">
          <article class="kf-card kf-card--xl reader-card">
            <header class="reader-card-header">
              <div class="kf-stack kf-stack--xs">
                <span class="text-label-sm text-primary reader-book-label">
                  {{ lesson().bookLabel }}
                </span>
                <h2 class="text-headline-md reader-passage-title">
                  {{ lesson().passageTitle }}
                </h2>
              </div>

              <div class="reader-legend" aria-label="Legenda de cores">
                <span class="reader-legend-item text-body-sm text-muted">
                  <span class="reader-legend-dot reader-legend-dot--noun" aria-hidden="true"></span>
                  Substantivos
                </span>
                <span class="reader-legend-item text-body-sm text-muted">
                  <span class="reader-legend-dot reader-legend-dot--verb" aria-hidden="true"></span>
                  Verbos
                </span>
                <span class="reader-legend-item text-body-sm text-muted">
                  <span
                    class="reader-legend-dot reader-legend-dot--unknown"
                    aria-hidden="true"
                  ></span>
                  Palavra nova
                </span>
              </div>
            </header>

            <div class="text-greek-lg reader-passage">
              @for (paragraph of lesson().paragraphs; track paragraph.id) {
                <p
                  class="reader-paragraph"
                  [class.reader-paragraph--translit]="showTransliteration()"
                >
                  @for (verse of paragraph.verses; track verse.number) {
                    <span
                      class="reader-verse"
                      [class.reader-verse--active]="isVerseActive(verse.number)"
                      [class.reader-verse--translit]="showTransliteration()"
                    >
                      <button
                        type="button"
                        class="reader-verse-num text-mono-sm text-muted"
                        [class.reader-verse-num--translit]="showTransliteration()"
                        [attr.aria-label]="'Focar ' + verse.reference"
                        (click)="focusVerse(verse)"
                      >
                        <sup>{{ verse.number }}</sup>
                      </button>
                      @if (!showTransliteration()) {
                        {{ ' ' }}
                      }
                      @for (token of verse.tokens; track $index; let last = $last) {
                        <span
                          class="reader-token-cell"
                          [class.reader-token-cell--translit]="showTransliteration()"
                          [class.reader-token-cell--last]="last"
                        >
                          <button
                            type="button"
                            class="reader-token"
                            [class]="tokenClasses(token)"
                            [class.reader-token--translit]="showTransliteration()"
                            [class.reader-token--selected]="isTokenSelected(verse.number, $index)"
                            [attr.data-familiarity]="familiarityFor(token.lexiconId)"
                            (click)="inspectToken(token, verse.number, $index)"
                          >
                            <span class="reader-token-surface">{{ token.surface }}</span>
                            @if (showTransliteration()) {
                              <span class="reader-translit">
                                {{ tokenTransliteration(token) }}
                              </span>
                            }
                          </button>
                          @if (token.trailing) {
                            <span class="reader-trailing">{{ token.trailing }}</span>
                          }
                        </span>
                        @if (showTransliteration()) {
                          <wbr />
                        } @else {
                          {{ ' ' }}
                        }
                      }
                    </span>
                  }
                </p>
              }
            </div>

            <footer class="reader-card-footer">
              <span class="text-body-sm text-muted">
                {{
                  lesson().footerHint ??
                    'Toque em qualquer palavra para ver o contexto e avaliar sua familiaridade (1–4).'
                }}
              </span>

              <button type="button" class="kf-btn kf-btn--secondary" (click)="completed.emit()">
                <span>{{ lesson().completeCtaLabel ?? 'Concluir e ir para Fixação' }}</span>
                <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
              </button>
            </footer>
          </article>
        </div>
      </main>

      <app-reader-audio-bar
        [currentReference]="activeVerse().reference"
        [currentTimeSeconds]="currentTimeSeconds()"
        [totalDurationSeconds]="lesson().audio.totalDurationSeconds"
        [peaks]="lesson().audio.waveformPeaks"
        [isPlaying]="isPlaying()"
        [speed]="playbackSpeed()"
        (togglePlay)="togglePlay()"
        (toggleSpeed)="toggleSpeed()"
        (repeatSentence)="repeatActiveVerse()"
        (seek)="seekTo($event)"
      />

      @if (activeLexiconEntry(); as entry) {
        <app-word-inspector-modal
          [entry]="entry"
          [contextVerse]="selectedVerse()"
          [clickedTokenIndex]="selectedRef()?.tokenIndex ?? null"
          [pronunciation]="pronunciation()"
          [showTransliteration]="showTransliteration()"
          [isUnknown]="isWordUnknown(entry.id)"
          [familiarity]="familiarityFor(entry.id)"
          (closed)="closeWordModal()"
          (familiaritySelected)="onRateFamiliarity(entry.id, $event)"
          (playAudio)="onPlayWordAudio($event)"
        />
      }
    </div>
  `,
  styles: `
    .reader-shell {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      padding-bottom: 112px;
      background-color: var(--color-surface);
    }

    .reader-header {
      position: sticky;
      top: 0;
      z-index: 10;
      background-color: var(--color-surface-container-lowest);
      border-bottom: var(--border-default);
      padding: var(--gutter-md) var(--gutter-lg);
    }

    .reader-header-inner {
      max-width: 72rem;
      margin-inline: auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);
    }

    .reader-header-left {
      display: flex;
      align-items: center;
      gap: var(--gutter-md);
    }

    .reader-back-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 0;
      background: transparent;
      color: var(--color-on-surface-variant);
      cursor: pointer;
      padding: 4px 6px;
      border-radius: var(--radius-sm);
      transition:
        color var(--transition-state),
        background-color var(--transition-state);

      &:hover {
        color: var(--color-on-surface);
        background-color: var(--color-surface-container-low);
      }

      .material-symbols-outlined {
        font-size: 18px;
      }
    }

    .reader-divider {
      color: var(--color-outline-variant);
    }

    .reader-title {
      color: var(--color-on-surface);
    }

    .reader-header-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
    }

    .reader-coverage {
      font-variant-numeric: tabular-nums;

      .material-symbols-outlined {
        font-size: 16px;
      }
    }

    .reader-toggle {
      padding: 6px 14px;

      .material-symbols-outlined {
        font-size: 16px;
      }

      &--active {
        border-color: var(--color-primary);
      }
    }

    .reader-main {
      flex: 1;
      padding: var(--gutter-xl) var(--gutter-lg);

      @media (max-width: 640px) {
        padding: var(--gutter-md);
      }
    }

    .reader-card {
      padding: 40px;
      display: flex;
      flex-direction: column;
      gap: var(--gutter-lg);

      @media (max-width: 640px) {
        padding: var(--gutter-lg);
      }
    }

    .reader-card-header {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: var(--gutter-sm);
      padding-bottom: var(--gutter-md);
      border-bottom: var(--border-default);
    }

    .reader-book-label {
      text-transform: uppercase;
    }

    .reader-passage-title {
      color: var(--color-on-surface);
    }

    .reader-legend {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--gutter-md);
    }

    .reader-legend-item {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .reader-legend-dot {
      width: 10px;
      height: 10px;
      border-radius: var(--radius-full);

      &--noun {
        background-color: var(--color-noun);
      }

      &--verb {
        background-color: var(--color-verb);
      }

      &--unknown {
        background-color: var(--color-amber-accent);
      }
    }

    .reader-passage {
      display: flex;
      flex-direction: column;
      gap: 20px;
      color: var(--color-on-surface);
    }

    .reader-paragraph {
      margin: 0;
      padding: 4px var(--gutter-sm);
      line-height: 1.9;

      &--translit {
        line-height: 1;
      }
    }

    .reader-verse {
      border-radius: var(--radius-sm);
      padding: 2px 4px;
      box-decoration-break: clone;
      -webkit-box-decoration-break: clone;
      transition: background-color var(--transition-state);

      &--active:not(.reader-verse--translit) {
        background-color: rgba(29, 78, 216, 0.06);
      }

      &--translit {
        padding: 0;
        background-color: transparent;
      }

      &--active.reader-verse--translit .reader-verse-num--translit,
      &--active.reader-verse--translit .reader-token-cell--translit {
        background-color: rgba(29, 78, 216, 0.06);
      }

      &--translit .reader-verse-num--translit {
        border-radius: var(--radius-sm) 0 0 var(--radius-sm);
      }

      &--translit .reader-token-cell--last {
        border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
        padding-right: 8px;
      }
    }

    .reader-verse-num {
      border: 0;
      background: transparent;
      padding: 0 3px 0 0;
      cursor: pointer;
      vertical-align: baseline;

      &:hover {
        color: var(--color-primary);
      }

      &--translit {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        vertical-align: top;
        padding: 4px 2px 6px 8px;
        margin-bottom: 10px;
        min-height: 66px;
        box-sizing: border-box;
        transition:
          background-color var(--transition-state),
          color var(--transition-state);

        sup {
          top: -0.65em;
        }
      }
    }

    .reader-token-cell {
      display: inline;

      &--translit {
        display: inline-flex;
        align-items: flex-start;
        vertical-align: top;
        padding: 4px 3px 6px;
        margin-bottom: 10px;
        min-height: 66px;
        box-sizing: border-box;
        transition: background-color var(--transition-state);
      }
    }

    .reader-trailing {
      font-family: var(--font-greek);
      line-height: 1.4;
      padding-top: 2px;
      margin-left: 1px;
      color: var(--color-on-surface);
    }

    .reader-translit {
      font-family: var(--font-sans);
      font-size: 11px;
      font-weight: 500;
      line-height: 1.25;
      color: var(--color-on-surface-variant);
      letter-spacing: 0.1px;
      margin-top: 2px;
      white-space: nowrap;
    }

    .reader-token {
      border: 0;
      background: transparent;
      font: inherit;
      color: inherit;
      padding: 0 3px;
      border-radius: 6px;
      cursor: pointer;
      transition:
        background-color var(--transition-state),
        color var(--transition-state),
        box-shadow var(--transition-state);

      &--translit {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        padding: 2px 5px 4px;
        line-height: 1.4;
        vertical-align: top;
      }

      &:hover {
        background-color: rgba(24, 24, 27, 0.07);
      }

      &:hover .reader-token-surface {
        text-decoration: underline;
        text-underline-offset: 4px;
      }

      &.greek-noun:hover {
        background-color: var(--color-noun-soft);
      }

      &.greek-verb:hover {
        background-color: var(--color-verb-soft);
      }

      &--unknown {
        background-color: var(--color-amber-soft);
        color: var(--color-on-amber-soft);
        box-shadow: inset 0 -2px 0 var(--color-amber-accent);

        .reader-translit {
          color: var(--color-on-amber-soft);
          opacity: 0.85;
        }

        &:hover {
          background-color: var(--color-amber-soft);
          filter: brightness(0.97);
        }
      }

      &--selected {
        padding-inline: 5px;
        box-shadow: 0 0 0 2px var(--color-primary);

        &:not(.greek-noun):not(.greek-verb):not(.reader-token--unknown) {
          background-color: rgba(29, 78, 216, 0.1);
        }
      }
    }

    .reader-card-footer {
      padding-top: var(--gutter-md);
      border-top: var(--border-default);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);

      .material-symbols-outlined {
        font-size: 18px;
      }
    }

    .material-symbols-outlined {
      display: inline-block;
      width: 1em;
      height: 1em;
      line-height: 1 !important;
      overflow: hidden;
      white-space: nowrap;
      vertical-align: middle;
    }
  `,
})
export class GuidedReaderViewComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly lesson = input.required<GuidedReadingLesson>();

  readonly backClicked = output<void>();
  readonly completed = output<void>();
  readonly familiarityRated = output<FamiliarityRatingEvent>();
  readonly pronunciationChange = output<PronunciationSystem>();

  protected readonly grammarColorsEnabled = signal(true);
  protected readonly showTransliteration = signal(false);
  protected readonly pronunciation = signal<PronunciationSystem>('koine');
  protected readonly isPlaying = signal(false);
  protected readonly playbackSpeed = signal<PlaybackSpeed>(1.0);
  protected readonly currentTimeSeconds = signal(0);
  protected readonly selectedRef = signal<SelectedWordRef | null>(null);

  protected readonly familiarityByLexicon = linkedSignal<
    GuidedReadingLesson,
    Record<string, FamiliarityLevel>
  >({
    source: this.lesson,
    computation: (lesson) => ({ ...(lesson.initialFamiliarity ?? {}) }),
  });

  protected readonly unknownLexiconIds = linkedSignal<GuidedReadingLesson, Set<string>>({
    source: this.lesson,
    computation: (lesson) => new Set(lesson.unknownLexiconIds ?? []),
  });

  private timerId: ReturnType<typeof setInterval> | null = null;

  protected readonly allVerses = computed<GuidedReadingVerse[]>(() =>
    this.lesson().paragraphs.flatMap((paragraph) => paragraph.verses),
  );

  protected readonly activeVerse = computed<GuidedReadingVerse>(() => {
    const verses = this.allVerses();
    const t = this.currentTimeSeconds();
    return (
      verses.find((v) => t >= v.audioStartSeconds && t < v.audioEndSeconds) ??
      verses[verses.length - 1]
    );
  });

  protected readonly selectedVerse = computed<GuidedReadingVerse | null>(() => {
    const ref = this.selectedRef();
    if (!ref) return null;
    return this.allVerses().find((v) => v.number === ref.verseNumber) ?? null;
  });

  protected readonly activeLexiconEntry = computed<LexiconEntry | null>(() => {
    const ref = this.selectedRef();
    if (!ref) return null;
    return this.lesson().lexicon[ref.lexiconId] ?? null;
  });

  protected readonly lexicalCoveragePercent = computed(() => {
    const tokens = this.allVerses().flatMap((v) => v.tokens);
    if (tokens.length === 0) return this.lesson().lexicalCoveragePercent;
    const unknownSet = this.unknownLexiconIds();
    const knownCount = tokens.filter((t) => !unknownSet.has(t.lexiconId)).length;
    return Math.round((knownCount / tokens.length) * 100);
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.stopTimer());
  }

  protected isVerseActive(verseNumber: number): boolean {
    return this.activeVerse()?.number === verseNumber;
  }

  protected isTokenSelected(verseNumber: number, tokenIndex: number): boolean {
    const ref = this.selectedRef();
    return !!ref && ref.verseNumber === verseNumber && ref.tokenIndex === tokenIndex;
  }

  protected isWordUnknown(lexiconId: string): boolean {
    return this.unknownLexiconIds().has(lexiconId);
  }

  protected familiarityFor(lexiconId: string): FamiliarityLevel | null {
    return this.familiarityByLexicon()[lexiconId] ?? null;
  }

  protected tokenTransliteration(token: GuidedReadingToken): string {
    const fallback = this.lesson().lexicon[token.lexiconId]?.lemmaTransliteration;
    return resolveTransliteration(token.transliteration ?? fallback, this.pronunciation());
  }

  protected tokenClasses(token: GuidedReadingToken): string {
    if (this.isWordUnknown(token.lexiconId)) {
      return 'greek-amber reader-token--unknown';
    }
    if (!this.grammarColorsEnabled()) return '';
    const role = token.role ?? this.lesson().lexicon[token.lexiconId]?.role ?? 'other';
    if (role === 'noun') return 'greek-noun';
    if (role === 'verb') return 'greek-verb';
    return '';
  }

  protected toggleGrammarColors(): void {
    this.grammarColorsEnabled.update((on) => !on);
  }

  protected toggleTransliteration(): void {
    this.showTransliteration.update((on) => !on);
  }

  protected togglePronunciation(): void {
    const next: PronunciationSystem = this.pronunciation() === 'koine' ? 'erasmian' : 'koine';
    this.pronunciation.set(next);
    this.pronunciationChange.emit(next);
  }

  protected inspectToken(token: GuidedReadingToken, verseNumber: number, tokenIndex: number): void {
    this.selectedRef.set({ verseNumber, tokenIndex, lexiconId: token.lexiconId });
  }

  protected closeWordModal(): void {
    this.selectedRef.set(null);
  }

  protected onRateFamiliarity(lexiconId: string, level: FamiliarityLevel): void {
    this.familiarityByLexicon.update((map) => ({ ...map, [lexiconId]: level }));

    this.unknownLexiconIds.update((current) => {
      const next = new Set(current);
      if (level === 1) {
        next.add(lexiconId);
      } else {
        next.delete(lexiconId);
      }
      return next;
    });

    const verse = this.selectedVerse();
    const contextGreek = verse
      ? verse.tokens.map((t) => `${t.surface}${t.trailing ?? ''}`).join(' ')
      : '';

    this.familiarityRated.emit({
      lexiconId,
      level,
      verseReference: verse?.reference ?? this.lesson().reference,
      contextGreek,
      timestamp: new Date().toISOString(),
    });
  }

  protected onPlayWordAudio(_word: LexiconEntry): void {
    // Ready to wire backend audio URLs when available.
  }

  protected focusVerse(verse: GuidedReadingVerse): void {
    this.currentTimeSeconds.set(verse.audioStartSeconds);
  }

  protected togglePlay(): void {
    if (this.isPlaying()) {
      this.stopTimer();
      this.isPlaying.set(false);
      return;
    }

    if (this.currentTimeSeconds() >= this.lesson().audio.totalDurationSeconds) {
      this.currentTimeSeconds.set(0);
    }

    this.isPlaying.set(true);
    this.startTimer();
  }

  protected toggleSpeed(): void {
    this.playbackSpeed.update((s) => (s === 1.0 ? 0.8 : 1.0));
  }

  protected repeatActiveVerse(): void {
    this.currentTimeSeconds.set(this.activeVerse().audioStartSeconds);
    if (!this.isPlaying()) {
      this.isPlaying.set(true);
      this.startTimer();
    }
  }

  protected seekTo(seconds: number): void {
    const total = this.lesson().audio.totalDurationSeconds;
    this.currentTimeSeconds.set(Math.min(total, Math.max(0, seconds)));
  }

  private startTimer(): void {
    this.stopTimer();
    const tickMs = 200;
    this.timerId = setInterval(() => {
      const total = this.lesson().audio.totalDurationSeconds;
      const next = this.currentTimeSeconds() + (tickMs / 1000) * this.playbackSpeed();
      if (next >= total) {
        this.currentTimeSeconds.set(total);
        this.isPlaying.set(false);
        this.stopTimer();
      } else {
        this.currentTimeSeconds.set(next);
      }
    }, tickMs);
  }

  private stopTimer(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}

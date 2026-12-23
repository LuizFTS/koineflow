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
  PronunciationSystem,
  TransliterationValue,
  resolveTransliteration,
} from '../../../guided-reader/models/guided-reader.models';
import {
  WarmupAnswerEvent,
  WarmupExercise,
  WarmupOption,
  WarmupSession,
} from '../../models/warmup.models';

@Component({
  selector: 'app-warmup-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kf-focus-shell warmup-shell">
      <!-- Distraction-Free Focus Header -->
      <header class="warmup-header">
        <div class="warmup-header-inner">
          <button type="button" class="warmup-back-btn" (click)="backClicked.emit()">
            <span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>
            <span class="text-label-lg">{{ session().backLabel ?? 'Voltar ao Hub' }}</span>
          </button>

          <div class="warmup-progress">
            <div
              class="warmup-progress-track"
              role="progressbar"
              [attr.aria-label]="'Progresso ' + (currentIndex() + 1) + ' de ' + totalExercises()"
              [attr.aria-valuemin]="1"
              [attr.aria-valuemax]="totalExercises()"
              [attr.aria-valuenow]="currentIndex() + 1"
            >
              @for (ex of session().exercises; track ex.id; let idx = $index) {
                <button
                  type="button"
                  class="warmup-progress-seg"
                  [class.warmup-progress-seg--done]="
                    idx < currentIndex() || answeredCorrectIds().has(ex.id)
                  "
                  [class.warmup-progress-seg--current]="idx === currentIndex()"
                  [attr.aria-label]="'Ir para pergunta ' + (idx + 1)"
                  (click)="goToStep(idx)"
                ></button>
              }
            </div>
            <span class="text-label-md text-muted warmup-progress-label">
              {{ currentIndex() + 1 }} de {{ totalExercises() }}
            </span>
          </div>

          <div class="warmup-header-actions">
            <button
              type="button"
              class="kf-chip kf-chip--action warmup-toggle-chip"
              [class.kf-chip--primary]="showTransliteration()"
              [class.warmup-toggle-chip--active]="showTransliteration()"
              [class.kf-chip--input]="!showTransliteration()"
              [attr.aria-pressed]="showTransliteration()"
              (click)="toggleTransliteration()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">translate</span>
              <span>Transliteração: {{ showTransliteration() ? 'ON' : 'OFF' }}</span>
            </button>

            <button
              type="button"
              class="kf-chip kf-chip--action warmup-toggle-chip"
              [class.kf-chip--primary]="naturalAudioEnabled()"
              [class.warmup-toggle-chip--active]="naturalAudioEnabled()"
              [class.kf-chip--input]="!naturalAudioEnabled()"
              [attr.aria-pressed]="naturalAudioEnabled()"
              (click)="toggleNaturalAudio()"
            >
              <span class="material-symbols-outlined warmup-icon-filled" aria-hidden="true">
                {{ naturalAudioEnabled() ? 'volume_up' : 'volume_off' }}
              </span>
              <span>Áudio natural</span>
            </button>

            <div class="kf-chip kf-chip--amber warmup-xp-chip">
              <span class="material-symbols-outlined warmup-xp-icon" aria-hidden="true">bolt</span>
              <span>+{{ totalXp() }} XP</span>
            </div>
          </div>
        </div>
      </header>

      <!-- Full-Viewport Unified Focus Stage -->
      <main class="kf-focus-main">
        @if (currentExercise(); as exercise) {
          <div class="warmup-stage">
            <div class="warmup-step-meta">
              <span class="text-label-sm text-primary warmup-step-label">
                {{ exercise.stepLabel }}
              </span>
              <span class="text-body-sm text-muted">{{ exercise.subtitle }}</span>
            </div>

            <!-- Unified Exercise Card: Scene + Sentence + Question + Options + Feedback -->
            <section class="kf-card kf-card--xl warmup-card">
              <div class="warmup-hero">
                @if (exercise.imageUrl) {
                  <div class="warmup-scene-media">
                    <img
                      [src]="exercise.imageUrl"
                      [alt]="exercise.imageAlt ?? 'Cena ilustrada do exercício'"
                      class="warmup-scene-img"
                    />
                  </div>
                }

                <div class="warmup-prompt">
                  <div class="warmup-sentence-block">
                    <div class="warmup-sentence-row">
                      <p
                        class="text-greek-display warmup-sentence"
                        [class.warmup-sentence--translit]="showTransliteration()"
                      >
                        @for (token of exercise.sentenceTokens; track $index) {
                          <span
                            class="warmup-token-wrap"
                            [class.warmup-token-wrap--translit]="showTransliteration()"
                          >
                            <span class="warmup-token-greek">
                              <span
                                [class.warmup-token--noun]="token.role === 'noun'"
                                [class.warmup-token--verb]="token.role === 'verb'"
                              >{{ token.text }}</span>{{ token.trailing ?? '' }}
                            </span>
                            @if (showTransliteration()) {
                              <span class="warmup-translit">
                                {{ translit(token.transliteration) }}
                              </span>
                            }
                          </span>
                          {{ ' ' }}
                        }
                      </p>

                      <button
                        type="button"
                        class="warmup-play-btn kf-btn kf-btn--primary kf-btn--icon"
                        [class.warmup-play-btn--pulsing]="audioPulsing()"
                        aria-label="Ouvir frase em grego"
                        (click)="playSentenceAudio()"
                      >
                        <span class="material-symbols-outlined" aria-hidden="true">volume_up</span>
                      </button>
                    </div>

                    <div class="warmup-hint-row">
                      <button
                        type="button"
                        class="warmup-hint-btn text-label-md"
                        [attr.aria-expanded]="hintVisible()"
                        (click)="toggleHint()"
                      >
                        <span class="material-symbols-outlined warmup-hint-icon" aria-hidden="true">
                          {{ hintVisible() ? 'visibility_off' : 'visibility' }}
                        </span>
                        <span>{{ hintVisible() ? 'Ocultar dica visual' : 'Ver dica visual' }}</span>
                      </button>

                      @if (hintVisible()) {
                        <span class="text-body-sm text-muted warmup-hint-text">
                          {{ exercise.visualHintPt }}
                        </span>
                      }
                    </div>
                  </div>

                  <div class="warmup-question-block">
                    <span class="text-label-sm text-primary warmup-question-label">
                      {{ exercise.questionLabel }}
                    </span>
                    <h1 class="text-greek-lg warmup-question">{{ exercise.questionGreek }}</h1>
                    @if (showTransliteration() && exercise.questionTransliteration) {
                      <span class="text-body-sm text-muted warmup-question-translit">
                        {{ translit(exercise.questionTransliteration) }}
                      </span>
                    }
                  </div>
                </div>
              </div>

              <!-- 3 Horizontal Tactile Options -->
              <div class="warmup-options-grid" role="group" aria-label="Alternativas">
                @for (option of exercise.options; track option.id) {
                  <button
                    type="button"
                    class="warmup-option"
                    [class.warmup-option--correct]="
                      selectedOptionId() === option.id && option.isCorrect
                    "
                    [class.warmup-option--wrong]="
                      selectedOptionId() === option.id && !option.isCorrect
                    "
                    [attr.aria-pressed]="selectedOptionId() === option.id"
                    (click)="selectOption(exercise, option)"
                  >
                    <span
                      class="material-symbols-outlined warmup-option-icon"
                      [class]="
                        'material-symbols-outlined warmup-option-icon warmup-option-icon--' +
                        (option.iconTone ?? 'primary')
                      "
                      aria-hidden="true"
                    >
                      {{ option.icon }}
                    </span>

                    <span class="warmup-option-text">
                      <span class="text-greek-md warmup-option-label">
                        {{ option.labelGreek }}
                      </span>
                      @if (showTransliteration() && option.transliteration) {
                        <span class="warmup-option-translit">
                          {{ translit(option.transliteration) }}
                        </span>
                      }
                    </span>
                  </button>
                }
              </div>

              <!-- Inline Feedback Bar -->
              <div class="warmup-feedback-slot">
                @if (selectedOption(); as chosen) {
                  <div
                    class="warmup-feedback"
                    [class.warmup-feedback--correct]="chosen.isCorrect"
                    [class.warmup-feedback--wrong]="!chosen.isCorrect"
                    role="status"
                    aria-live="polite"
                  >
                    <div class="warmup-feedback-content">
                      <span
                        class="material-symbols-outlined warmup-feedback-icon"
                        aria-hidden="true"
                      >
                        {{ chosen.isCorrect ? 'check_circle' : 'lightbulb' }}
                      </span>
                      <div class="warmup-feedback-copy">
                        <span class="text-title-md">
                          {{
                            chosen.isCorrect
                              ? exercise.feedback.correctTitle
                              : exercise.feedback.wrongTitle
                          }}
                        </span>
                        <span class="text-body-sm">
                          {{
                            chosen.isCorrect
                              ? exercise.feedback.correctDetail
                              : exercise.feedback.wrongDetail
                          }}
                        </span>
                      </div>
                    </div>

                    @if (chosen.isCorrect) {
                      <button
                        type="button"
                        class="kf-btn kf-btn--success"
                        (click)="onContinue()"
                      >
                        <span>
                          {{
                            isLastExercise()
                              ? (session().completeCtaLabel ?? 'Ir para Leitura Guiada')
                              : 'Próxima pergunta'
                          }}
                        </span>
                        <span class="material-symbols-outlined" aria-hidden="true">
                          arrow_forward
                        </span>
                      </button>
                    }
                  </div>
                } @else {
                  <div class="warmup-feedback-placeholder text-body-sm text-muted">
                    Toque na alternativa que responde à cena em grego.
                  </div>
                }
              </div>
            </section>
          </div>
        }
      </main>
    </div>
  `,
  styles: `
    .warmup-header {
      flex-shrink: 0;
      background-color: var(--color-surface-container-lowest);
      border-bottom: var(--border-default);
      padding: 12px var(--gutter-lg);
    }

    .warmup-header-inner {
      max-width: 72rem;
      margin-inline: auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);
    }

    .warmup-back-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 0;
      background: transparent;
      color: var(--color-on-surface-variant);
      cursor: pointer;
      padding: 4px 6px;
      border-radius: var(--radius-sm);
      transition: color var(--transition-state), background-color var(--transition-state);

      &:hover {
        color: var(--color-on-surface);
        background-color: var(--color-surface-container-low);
      }

      .material-symbols-outlined {
        font-size: 18px;
      }
    }

    .warmup-progress {
      flex: 1;
      max-width: 24rem;
      min-width: 150px;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .warmup-progress-track {
      flex: 1;
      display: grid;
      grid-auto-flow: column;
      grid-auto-columns: 1fr;
      gap: 6px;
    }

    .warmup-progress-seg {
      height: 10px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-full);
      background-color: var(--color-surface-container-high);
      cursor: pointer;
      transition: background-color var(--transition-state), transform var(--duration-press) ease-out;

      &:hover {
        transform: scaleY(1.15);
      }

      &--done {
        background-color: var(--color-success);
      }

      &--current {
        background-color: var(--color-primary);
      }
    }

    .warmup-progress-label {
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .warmup-header-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }

    .warmup-toggle-chip {
      padding: 6px 12px;

      &--active {
        border-color: var(--color-primary);
      }

      .material-symbols-outlined {
        font-size: 16px;
      }
    }

    .warmup-xp-chip {
      font-variant-numeric: tabular-nums;
      padding: 6px 12px;
    }

    .warmup-xp-icon {
      font-size: 16px;
      color: var(--color-amber-accent);
      font-variation-settings: 'FILL' 1;
    }

    .warmup-icon-filled {
      font-variation-settings: 'FILL' 1;
    }

    .warmup-stage {
      width: 100%;
      max-width: 72rem;
      margin-inline: auto;
      flex: 1;
      min-height: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .warmup-step-meta {
      flex-shrink: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-sm);
    }

    .warmup-step-label {
      text-transform: uppercase;
    }

    .warmup-card {
      flex: 1;
      min-height: 0;
      padding: var(--gutter-lg);
      display: flex;
      flex-direction: column;
      gap: 20px;

      @media (max-width: 640px) {
        padding: var(--gutter-md);
      }
    }

    .warmup-hero {
      flex: 1;
      min-height: 0;
      display: grid;
      grid-template-columns: minmax(260px, 1fr) minmax(0, 1.35fr);
      gap: var(--gutter-lg);
      align-items: stretch;

      @media (max-width: 720px) {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    .warmup-scene-media {
      min-height: 180px;
      max-height: 100%;
      border-radius: var(--radius-lg);
      border: var(--border-default);
      background-color: var(--color-surface-container-low);
      overflow: hidden;

      @media (max-width: 720px) {
        height: 13rem;
      }
    }

    .warmup-scene-img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .warmup-prompt {
      display: flex;
      flex-direction: column;
      justify-content: center;
      gap: 20px;
      min-width: 0;
    }

    .warmup-sentence-block {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .warmup-sentence-row {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--gutter-md);
    }

    .warmup-sentence {
      color: var(--color-on-surface);
      margin: 0;
      font-size: clamp(22px, 2.3vw, 30px);
      line-height: 1.5;

      &--translit {
        line-height: 1.25;
      }
    }

    .warmup-token-wrap {
      display: inline;

      &--translit {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        vertical-align: top;
        margin-right: 4px;
        margin-bottom: 4px;
      }
    }

    .warmup-token-greek {
      white-space: nowrap;
    }

    .warmup-translit {
      font-family: var(--font-sans);
      font-size: 11px;
      font-weight: 500;
      line-height: 1.2;
      color: var(--color-on-surface-variant);
      margin-top: 2px;
    }

    .warmup-token--noun {
      color: var(--color-noun);
    }

    .warmup-token--verb {
      color: var(--color-verb);
    }

    .warmup-play-btn {
      width: 44px;
      height: 44px;
      min-width: 44px;
      min-height: 44px;
      border-radius: var(--radius-full);
      flex-shrink: 0;

      &--pulsing {
        box-shadow: 0 0 0 6px var(--color-amber-soft);
      }
    }

    .warmup-hint-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      min-height: 30px;
    }

    .warmup-hint-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border: 0;
      border-radius: var(--radius-sm);
      background-color: var(--color-surface-container-low);
      color: var(--color-on-surface-variant);
      cursor: pointer;
      transition: background-color var(--transition-state), color var(--transition-state);

      &:hover {
        background-color: var(--color-surface-container);
        color: var(--color-on-surface);
      }
    }

    .warmup-hint-icon {
      font-size: 16px;
      color: var(--color-amber-accent);
    }

    .warmup-question-block {
      padding-top: 16px;
      border-top: var(--border-default);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .warmup-question-label {
      text-transform: uppercase;
    }

    .warmup-question {
      color: var(--color-on-surface);
      margin: 0;
      line-height: 1.35;
    }

    .warmup-question-translit {
      font-style: italic;
    }

    .warmup-options-grid {
      flex-shrink: 0;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--gutter-md);

      @media (max-width: 640px) {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    .warmup-option {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 16px var(--gutter-md);
      border-radius: var(--radius-xl);
      border: 2px solid var(--color-outline-variant);
      border-bottom-width: 4px;
      background-color: var(--color-surface);
      color: var(--color-on-surface);
      text-align: left;
      cursor: pointer;
      transition:
        transform var(--duration-press) var(--ease-state-change),
        background-color var(--transition-state),
        border-color var(--transition-state);

      &:hover:not(.warmup-option--correct):not(.warmup-option--wrong) {
        border-color: var(--color-primary);
        background-color: var(--color-primary-soft);
      }

      &:active {
        transform: translateY(1px);
        border-bottom-width: 2px;
      }

      &--correct {
        border-color: var(--color-success);
        border-bottom-color: var(--color-success-depth);
        background-color: var(--color-success-soft);
      }

      &--wrong {
        border-color: var(--color-amber-accent);
        border-bottom-color: var(--color-tertiary);
        background-color: var(--color-amber-soft);
      }
    }

    .warmup-option-icon {
      font-size: 26px;
      flex-shrink: 0;

      &--primary {
        color: var(--color-primary);
      }

      &--amber {
        color: var(--color-amber-accent);
      }

      &--secondary {
        color: var(--color-secondary);
      }

      &--muted {
        color: var(--color-on-surface-variant);
      }
    }

    .warmup-option-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .warmup-option-label {
      color: var(--color-on-surface);
      line-height: 1.25;
    }

    .warmup-option-translit {
      font-family: var(--font-sans);
      font-size: 11px;
      font-weight: 500;
      color: var(--color-on-surface-variant);
    }

    .warmup-feedback-slot {
      flex-shrink: 0;
    }

    .warmup-feedback-placeholder {
      padding: 14px var(--gutter-md);
      border-radius: var(--radius-md);
      background-color: var(--color-surface-container-low);
      text-align: center;
    }

    .warmup-feedback {
      border-radius: var(--radius-md);
      padding: 14px var(--gutter-md);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);

      &--correct {
        background-color: var(--color-success-soft);
        color: var(--color-on-success-soft);
      }

      &--wrong {
        background-color: var(--color-amber-soft);
        color: var(--color-on-amber-soft);
      }
    }

    .warmup-feedback-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .warmup-feedback-icon {
      font-size: 24px;
      font-variation-settings: 'FILL' 1;
      flex-shrink: 0;
    }

    .warmup-feedback-copy {
      display: flex;
      flex-direction: column;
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
export class WarmupViewComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly session = input.required<WarmupSession>();
  readonly pronunciation = input<PronunciationSystem>('koine');

  readonly backClicked = output<void>();
  readonly answerSubmitted = output<WarmupAnswerEvent>();
  readonly completed = output<{ totalXp: number }>();

  protected readonly naturalAudioEnabled = signal(true);
  protected readonly showTransliteration = signal(false);
  protected readonly hintVisible = signal(false);
  protected readonly audioPulsing = signal(false);
  protected readonly selectedOptionId = signal<string | null>(null);

  protected readonly currentIndex = linkedSignal<WarmupSession, number>({
    source: this.session,
    computation: (session) => {
      const idx = session.initialStepIndex ?? 0;
      return Math.min(Math.max(0, idx), Math.max(0, session.exercises.length - 1));
    },
  });

  protected readonly totalXp = linkedSignal<WarmupSession, number>({
    source: this.session,
    computation: (session) => session.initialXp,
  });

  protected readonly answeredCorrectIds = linkedSignal<WarmupSession, Set<string>>({
    source: this.session,
    computation: () => new Set<string>(),
  });

  private pulseTimeout: ReturnType<typeof setTimeout> | null = null;

  protected readonly totalExercises = computed(() => this.session().exercises.length);

  protected readonly currentExercise = computed<WarmupExercise | null>(() => {
    const list = this.session().exercises;
    return list[this.currentIndex()] ?? null;
  });

  protected readonly isLastExercise = computed(
    () => this.currentIndex() >= this.totalExercises() - 1
  );

  protected readonly selectedOption = computed<WarmupOption | null>(() => {
    const exercise = this.currentExercise();
    const id = this.selectedOptionId();
    if (!exercise || !id) return null;
    return exercise.options.find((opt) => opt.id === id) ?? null;
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.pulseTimeout !== null) {
        clearTimeout(this.pulseTimeout);
      }
    });
  }

  protected translit(value: TransliterationValue | undefined): string {
    return resolveTransliteration(value, this.pronunciation());
  }

  protected toggleTransliteration(): void {
    this.showTransliteration.update((on) => !on);
  }

  protected toggleNaturalAudio(): void {
    this.naturalAudioEnabled.update((on) => !on);
  }

  protected toggleHint(): void {
    this.hintVisible.update((visible) => !visible);
  }

  protected playSentenceAudio(): void {
    this.audioPulsing.set(true);
    if (this.pulseTimeout !== null) {
      clearTimeout(this.pulseTimeout);
    }
    this.pulseTimeout = setTimeout(() => this.audioPulsing.set(false), 700);
  }

  protected selectOption(exercise: WarmupExercise, option: WarmupOption): void {
    this.selectedOptionId.set(option.id);

    let xpAwarded = 0;
    if (option.isCorrect && !this.answeredCorrectIds().has(exercise.id)) {
      xpAwarded = exercise.xpReward;
      this.totalXp.update((xp) => xp + xpAwarded);
      this.answeredCorrectIds.update((set) => {
        const next = new Set(set);
        next.add(exercise.id);
        return next;
      });
    }

    this.answerSubmitted.emit({
      sessionId: this.session().id,
      exerciseId: exercise.id,
      optionId: option.id,
      isCorrect: option.isCorrect,
      xpAwarded,
      timestamp: new Date().toISOString(),
    });
  }

  protected goToStep(index: number): void {
    if (index < 0 || index >= this.totalExercises()) return;
    this.currentIndex.set(index);
    this.selectedOptionId.set(null);
    this.hintVisible.set(false);
  }

  protected onContinue(): void {
    if (this.isLastExercise()) {
      this.completed.emit({ totalXp: this.totalXp() });
      return;
    }
    this.goToStep(this.currentIndex() + 1);
  }
}

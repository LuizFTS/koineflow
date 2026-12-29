import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import {
  FamiliarityLevel,
  PronunciationSystem,
  TransliterationValue,
  resolveTransliteration,
} from '../../../guided-reader/models/guided-reader.models';
import {
  FSRS_RATING_OPTIONS,
  ReviewCard,
  ReviewResultEvent,
  ReviewSession,
} from '../../models/review.models';

@Component({
  selector: 'app-context-review-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kf-focus-shell review-shell">
      <!-- Distraction-Free Focus Header -->
      <header class="review-header">
        <div class="review-header-inner">
          <button type="button" class="review-back-btn" (click)="backClicked.emit()">
            <span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>
            <span class="text-label-lg">{{ session().backLabel ?? 'Voltar ao Hub' }}</span>
          </button>

          <div class="review-progress">
            <div
              class="review-progress-track"
              role="progressbar"
              [attr.aria-valuemin]="0"
              [attr.aria-valuemax]="totalCards()"
              [attr.aria-valuenow]="reviewedCount()"
              [attr.aria-label]="'Progresso ' + progressDisplay() + ' de ' + totalCards()"
            >
              <div class="review-progress-fill" [style.width.%]="progressPercent()"></div>
            </div>
            <span class="text-label-md text-muted review-progress-label">
              {{ progressDisplay() }} de {{ totalCards() }}
            </span>
          </div>

          <div class="review-header-actions">
            <button
              type="button"
              class="kf-chip kf-chip--action review-toggle-chip"
              [class.kf-chip--primary]="showTransliteration()"
              [class.review-toggle-chip--active]="showTransliteration()"
              [class.kf-chip--input]="!showTransliteration()"
              [attr.aria-pressed]="showTransliteration()"
              (click)="toggleTransliteration()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">translate</span>
              <span>Transliteração: {{ showTransliteration() ? 'ON' : 'OFF' }}</span>
            </button>

            <div class="kf-chip kf-chip--amber review-xp-chip">
              <span class="material-symbols-outlined review-xp-icon" aria-hidden="true">bolt</span>
              <span>+{{ totalXp() }} XP</span>
            </div>
          </div>
        </div>
      </header>

      <!-- Centered No-Scroll Review Stage -->
      <main class="kf-focus-main review-main">
        <div class="review-stage">
          <div class="review-step-meta">
            <span class="text-label-sm text-primary review-step-label">
              {{ session().stepLabel }}
            </span>
            <span class="text-body-sm text-muted">{{ session().subtitle }}</span>
          </div>

          @if (currentCard(); as card) {
            <article class="kf-card kf-card--xl review-card">
              <!-- Origin Tag & Root Tag -->
              <div class="review-card-tags">
                <span class="kf-chip kf-chip--primary review-tag">
                  <span class="material-symbols-outlined" aria-hidden="true">auto_stories</span>
                  {{ card.sourceTag }}
                </span>

                <span class="kf-chip review-tag">
                  <span>Raiz:</span>
                  <span class="text-greek-md review-root-greek">{{ card.rootLemma }}</span>
                  @if (showTransliteration() && card.rootTransliteration) {
                    <span class="review-root-translit">
                      ({{ translit(card.rootTransliteration) }})
                    </span>
                  }
                </span>
              </div>

              <!-- Greek Sentence with Highlighted Target Expression -->
              <div class="review-sentence-row">
                <h1
                  class="text-greek-display review-sentence"
                  [class.review-sentence--translit]="showTransliteration()"
                >
                  @for (seg of card.sentenceSegments; track $index) {
                    <span
                      class="review-token-wrap"
                      [class.review-token-wrap--translit]="showTransliteration()"
                    >
                      <span class="review-token-line">
                        <span
                          class="review-token-text"
                          [class.review-token-target]="seg.isTarget"
                          >{{ seg.text }}</span>{{ seg.trailing ?? '' }}
                      </span>
                      @if (showTransliteration() && seg.transliteration) {
                        <span
                          class="review-translit"
                          [class.review-translit--target]="seg.isTarget"
                        >
                          {{ translit(seg.transliteration) }}
                        </span>
                      }
                    </span>
                    {{ ' ' }}
                  }
                </h1>

                <button
                  type="button"
                  class="review-audio-btn kf-btn kf-btn--primary kf-btn--icon"
                  [class.review-audio-btn--pulsing]="audioPulsing()"
                  aria-label="Ouvir frase"
                  (click)="playAudio()"
                >
                  <span class="material-symbols-outlined" aria-hidden="true">volume_up</span>
                </button>
              </div>

              <!-- Answer Recall Area -->
              @if (answerRevealed()) {
                <div class="review-explanation">
                  <span class="text-title-md review-translation">{{ card.translationPt }}</span>
                  <p class="text-body-md text-muted review-tip">
                    Dica rápida:
                    @if (card.quickTipHighlightGreek) {
                      <strong class="review-tip-greek">{{ card.quickTipHighlightGreek }}</strong>
                    }
                    {{ card.quickTip }}
                  </p>
                </div>

                <!-- 4-Level FSRS Memory Calibration -->
                <div class="review-calibration">
                  <span class="text-label-md text-muted">
                    Como foi lembrar desta expressão? (atalhos 1–4)
                  </span>

                  <div
                    class="review-rating-grid"
                    role="group"
                    aria-label="Calibrar memória no FSRS de 1 a 4"
                  >
                    @for (opt of ratingOptions; track opt.rating) {
                      <button
                        type="button"
                        class="review-rating-btn"
                        [class]="'review-rating-btn review-rating-btn--level-' + opt.rating"
                        (click)="rateCard(card, opt.rating)"
                      >
                        <span class="review-rating-top">
                          <span class="text-mono-sm review-rating-num">{{ opt.rating }}</span>
                          <span class="text-label-lg">{{ opt.label }}</span>
                        </span>
                        <span class="text-body-sm review-rating-hint">{{ opt.hint }}</span>
                        <span class="text-mono-sm review-rating-interval">
                          {{ intervalFor(card, opt.rating) }}
                        </span>
                      </button>
                    }
                  </div>
                </div>
              } @else {
                <div class="review-recall-prompt">
                  <p class="text-body-md text-muted">
                    Tente captar o sentido da expressão destacada antes de revelar a resposta.
                  </p>
                  <button
                    type="button"
                    class="kf-btn kf-btn--primary kf-btn--lg review-reveal-btn"
                    (click)="revealAnswer()"
                  >
                    <span class="material-symbols-outlined" aria-hidden="true">visibility</span>
                    <span>Mostrar resposta</span>
                  </button>
                </div>
              }

              @if (lastFeedback(); as feedback) {
                <p class="text-label-md review-status" role="status" aria-live="polite">
                  {{ feedback }}
                </p>
              }
            </article>
          } @else {
            <!-- Session Complete Summary -->
            <article class="kf-card kf-card--xl review-card review-complete">
              <div class="review-complete-icon">
                <span class="material-symbols-outlined" aria-hidden="true">verified</span>
              </div>
              <div class="kf-stack kf-stack--xs review-complete-copy">
                <h1 class="text-headline-lg">Fixação concluída!</h1>
                <p class="text-body-md text-muted">
                  Você revisou {{ totalCards() }} expressões em contexto. O agendamento foi enviado
                  para o FSRS.
                </p>
              </div>
              <div class="review-complete-stats">
                <span class="kf-chip kf-chip--success">{{ totalCards() }} revisadas</span>
                <span class="kf-chip kf-chip--amber">+{{ totalXp() }} XP acumulados</span>
              </div>
              <div class="review-complete-actions">
                <button type="button" class="kf-btn kf-btn--outline" (click)="restartSession()">
                  <span class="material-symbols-outlined" aria-hidden="true">replay</span>
                  <span>Rever novamente</span>
                </button>
                <button type="button" class="kf-btn kf-btn--primary" (click)="completed.emit()">
                  <span>Voltar ao Hub</span>
                  <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                </button>
              </div>
            </article>
          }
        </div>
      </main>
    </div>
  `,
  styles: `
    .review-header {
      flex-shrink: 0;
      background-color: var(--color-surface-container-lowest);
      border-bottom: var(--border-default);
      padding: 12px var(--gutter-lg);
    }

    .review-header-inner {
      max-width: 64rem;
      margin-inline: auto;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);
    }

    .review-back-btn {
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

    .review-progress {
      flex: 1;
      max-width: 22rem;
      min-width: 140px;
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .review-progress-track {
      flex: 1;
      height: 10px;
      border-radius: var(--radius-full);
      background-color: var(--color-surface-container-high);
      overflow: hidden;
    }

    .review-progress-fill {
      height: 100%;
      border-radius: var(--radius-full);
      background-color: var(--color-primary);
      transition: width var(--duration-surface-enter) var(--ease-surface-enter);
    }

    .review-progress-label {
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }

    .review-header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .review-toggle-chip {
      padding: 6px 12px;

      &--active {
        border-color: var(--color-primary);
      }

      .material-symbols-outlined {
        font-size: 16px;
      }
    }

    .review-xp-chip {
      font-variant-numeric: tabular-nums;
      padding: 6px 12px;
    }

    .review-xp-icon {
      font-size: 16px;
      color: var(--color-amber-accent);
      font-variation-settings: 'FILL' 1;
    }

    .review-main {
      align-items: center;
      justify-content: center;
    }

    .review-stage {
      width: 100%;
      max-width: 48rem;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .review-step-meta {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-sm);
    }

    .review-step-label {
      text-transform: uppercase;
    }

    .review-card {
      padding: var(--gutter-xl);
      display: flex;
      flex-direction: column;
      gap: var(--gutter-lg);

      @media (max-width: 640px) {
        padding: var(--gutter-lg);
      }
    }

    .review-card-tags {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-sm);
    }

    .review-tag {
      .material-symbols-outlined {
        font-size: 16px;
      }
    }

    .review-root-greek {
      font-size: 15px;
      line-height: 1.2;
      color: var(--color-on-surface);
    }

    .review-root-translit {
      font-weight: 500;
      opacity: 0.85;
    }

    .review-sentence-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);
      padding-block: 8px;
    }

    .review-sentence {
      margin: 0;
      color: var(--color-on-surface);
      line-height: 1.6;

      &--translit {
        line-height: 1.3;
      }
    }

    .review-token-wrap {
      display: inline;

      &--translit {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        vertical-align: top;
        margin-right: 6px;
        margin-bottom: 6px;
      }
    }

    .review-token-line {
      white-space: nowrap;
    }

    .review-token-target {
      padding: 2px 10px;
      border-radius: var(--radius-sm);
      background-color: var(--color-secondary-soft);
      color: var(--color-on-secondary-soft);
      border: 1px solid var(--color-secondary);
    }

    .review-translit {
      font-family: var(--font-sans);
      font-size: 12px;
      font-weight: 500;
      color: var(--color-on-surface-variant);
      margin-top: 3px;

      &--target {
        color: var(--color-on-secondary-soft);
        font-weight: 600;
      }
    }

    .review-audio-btn {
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

    .review-explanation {
      background-color: var(--color-surface);
      border: var(--border-default);
      border-radius: var(--radius-lg);
      padding: 18px 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .review-translation {
      color: var(--color-on-surface);
    }

    .review-tip {
      margin: 0;
    }

    .review-tip-greek {
      font-family: var(--font-greek);
      color: var(--color-secondary);
      font-weight: 600;
    }

    .review-recall-prompt {
      background-color: var(--color-surface-container-low);
      border: var(--border-default);
      border-radius: var(--radius-lg);
      padding: var(--gutter-lg);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--gutter-md);

      p {
        margin: 0;
        max-width: 28rem;
      }
    }

    .review-reveal-btn {
      min-width: 14rem;

      .material-symbols-outlined {
        font-size: 18px;
      }
    }

    .review-calibration {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .review-rating-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 10px;

      @media (max-width: 640px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .review-rating-btn {
      padding: 14px 10px;
      border-radius: var(--radius-xl);
      border: 2px solid var(--color-outline-variant);
      border-bottom-width: 4px;
      background-color: var(--color-surface);
      color: var(--color-on-surface);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 3px;
      cursor: pointer;
      transition:
        transform var(--duration-press) var(--ease-state-change),
        background-color var(--transition-state),
        border-color var(--transition-state),
        opacity var(--transition-state);

      &:active {
        transform: translateY(1px);
        border-bottom-width: 2px;
      }

      &--level-1:hover {
        border-color: var(--color-secondary);
        background-color: var(--color-secondary-soft);
      }

      &--level-2 {
        background-color: var(--color-amber-soft);
        border-color: var(--color-amber-accent);
        color: var(--color-on-amber-soft);

        &:hover {
          opacity: 0.92;
        }
      }

      &--level-3 {
        background-color: var(--color-success-soft);
        border-color: var(--color-success);
        color: var(--color-on-success-soft);

        &:hover {
          opacity: 0.92;
        }
      }

      &--level-4 {
        background-color: var(--color-primary-soft);
        border-color: var(--color-primary);
        color: var(--color-on-primary-soft);

        &:hover {
          opacity: 0.92;
        }
      }
    }

    .review-rating-top {
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .review-rating-num {
      opacity: 0.7;
    }

    .review-rating-hint {
      font-size: 12px;
      opacity: 0.85;
    }

    .review-rating-interval {
      margin-top: 2px;
      opacity: 0.75;
    }

    .review-status {
      margin: 0;
      text-align: center;
      color: var(--color-success);
    }

    .review-complete {
      align-items: center;
      text-align: center;
      padding: 40px var(--gutter-xl);
    }

    .review-complete-icon {
      width: 64px;
      height: 64px;
      border-radius: var(--radius-full);
      background-color: var(--color-success-soft);
      color: var(--color-success);
      display: grid;
      place-items: center;

      .material-symbols-outlined {
        font-size: 36px;
        font-variation-settings: 'FILL' 1;
      }
    }

    .review-complete-copy {
      align-items: center;
      max-width: 28rem;
    }

    .review-complete-stats {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
    }

    .review-complete-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 12px;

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
export class ContextReviewViewComponent {
  private readonly destroyRef = inject(DestroyRef);

  readonly session = input.required<ReviewSession>();
  readonly pronunciation = input<PronunciationSystem>('koine');

  readonly backClicked = output<void>();
  readonly cardRated = output<ReviewResultEvent>();
  readonly completed = output<void>();

  protected readonly ratingOptions = FSRS_RATING_OPTIONS;
  protected readonly showTransliteration = signal(false);
  protected readonly answerRevealed = signal(false);
  protected readonly audioPulsing = signal(false);
  protected readonly lastFeedback = signal<string | null>(null);

  protected readonly queue = linkedSignal<ReviewSession, ReviewCard[]>({
    source: this.session,
    computation: (session) => {
      const start = Math.min(Math.max(0, session.initialStepIndex ?? 0), session.cards.length);
      return [...session.cards.slice(start)];
    },
  });

  protected readonly totalXp = linkedSignal<ReviewSession, number>({
    source: this.session,
    computation: (session) => session.initialXp,
  });

  protected readonly masteredIds = linkedSignal<ReviewSession, Set<string>>({
    source: this.session,
    computation: () => new Set<string>(),
  });

  private pulseTimeout: ReturnType<typeof setTimeout> | null = null;

  protected readonly totalCards = computed(
    () => this.session().totalDueCount ?? this.session().cards.length,
  );

  protected readonly reviewedCount = computed(() => this.masteredIds().size);

  protected readonly currentCard = computed<ReviewCard | null>(() => this.queue()[0] ?? null);

  protected readonly progressDisplay = computed(() => {
    const done = this.reviewedCount();
    const total = this.totalCards();
    return Math.min(total, done + (this.currentCard() ? 1 : 0));
  });

  protected readonly progressPercent = computed(() => {
    const total = this.totalCards();
    if (total === 0) return 0;
    return Math.min(100, Math.round((this.reviewedCount() / total) * 100));
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.pulseTimeout !== null) clearTimeout(this.pulseTimeout);
    });
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    const card = this.currentCard();
    if (!card) return;
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    if (!this.answerRevealed() && event.code === 'Space') {
      event.preventDefault();
      this.revealAnswer();
      return;
    }

    if (this.answerRevealed() && ['1', '2', '3', '4'].includes(event.key)) {
      event.preventDefault();
      this.rateCard(card, Number(event.key) as FamiliarityLevel);
    }
  }

  protected translit(value: TransliterationValue | undefined): string {
    return resolveTransliteration(value, this.pronunciation());
  }

  protected intervalFor(card: ReviewCard, rating: FamiliarityLevel): string {
    return (
      card.intervalPreviews?.[rating] ??
      this.ratingOptions.find((o) => o.rating === rating)?.intervalLabel ??
      ''
    );
  }

  protected toggleTransliteration(): void {
    this.showTransliteration.update((on) => !on);
  }

  protected revealAnswer(): void {
    this.answerRevealed.set(true);
    this.lastFeedback.set(null);
  }

  protected playAudio(): void {
    this.audioPulsing.set(true);
    if (this.pulseTimeout !== null) clearTimeout(this.pulseTimeout);
    this.pulseTimeout = setTimeout(() => this.audioPulsing.set(false), 700);
  }

  protected rateCard(card: ReviewCard, rating: FamiliarityLevel): void {
    const intervalLabel = this.intervalFor(card, rating);
    const xpAwarded = rating === 1 ? 0 : card.xpReward;

    if (rating === 1) {
      // Requeue "Rever logo" cards to the end of the current session.
      this.queue.update(([, ...rest]) => [...rest, card]);
      this.lastFeedback.set('Vamos rever esta frase ainda nesta sessão.');
    } else {
      this.queue.update(([, ...rest]) => rest);
      this.totalXp.update((xp) => xp + xpAwarded);
      this.masteredIds.update((set) => {
        const next = new Set(set);
        next.add(card.id);
        return next;
      });
      this.lastFeedback.set(
        rating === 2
          ? `Agendada para reforço (${intervalLabel}).`
          : `Excelente! Próxima revisão em ${intervalLabel}.`,
      );
    }

    this.answerRevealed.set(false);
    this.cardRated.emit({
      sessionId: this.session().id,
      cardId: card.id,
      lexiconId: card.lexiconId,
      rating,
      xpAwarded,
      timestamp: new Date().toISOString(),
    });
  }

  protected restartSession(): void {
    this.queue.set([...this.session().cards]);
    this.masteredIds.set(new Set<string>());
    this.totalXp.set(this.session().initialXp);
    this.answerRevealed.set(false);
    this.lastFeedback.set(null);
  }
}

import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import {
  FAMILIARITY_OPTIONS,
  FamiliarityLevel,
  GuidedReadingVerse,
  LexiconEntry,
  PronunciationSystem,
  TransliterationValue,
  resolveTransliteration,
} from '../../models/guided-reader.models';

@Component({
  selector: 'app-word-inspector-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (entry(); as word) {
      <div
        class="word-modal-backdrop"
        role="dialog"
        aria-modal="true"
        aria-labelledby="word-modal-lemma"
        (click)="onBackdropClick($event)"
      >
        <div class="word-modal-panel kf-popover">
          <!-- Layer 1: Audio, Lemma, Optional Transliteration, Intuitive Clue -->
          <div class="word-modal-header">
            <div class="word-modal-identity">
              <button
                type="button"
                class="word-modal-audio kf-btn kf-btn--primary kf-btn--icon"
                aria-label="Ouvir palavra"
                (click)="playAudio.emit(word)"
              >
                <span class="material-symbols-outlined" aria-hidden="true">volume_up</span>
              </button>
              <div class="word-modal-heading">
                <div class="word-modal-title-row">
                  <span id="word-modal-lemma" class="text-greek-lg word-modal-lemma">{{
                    word.lemmaDisplay
                  }}</span>
                  @if (isUnknown()) {
                    <span class="kf-chip kf-chip--amber word-modal-new-badge">Nova palavra</span>
                  }
                </div>
                @if (showTransliteration() && lemmaTransliteration()) {
                  <span class="text-mono-sm text-muted word-modal-translit">
                    {{ lemmaTransliteration() }}
                  </span>
                }
                <span class="text-body-sm text-muted">{{ word.intuitiveClue }}</span>
              </div>
            </div>

            <button
              type="button"
              class="kf-btn kf-btn--ghost kf-btn--icon word-modal-close"
              aria-label="Fechar modal"
              (click)="closed.emit()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">close</span>
            </button>
          </div>

          <!-- Context Sentence -->
          @if (contextVerse(); as verse) {
            <section class="word-modal-context" aria-label="Frase em contexto">
              <span class="text-label-sm text-muted word-modal-section-label">
                Na frase · {{ verse.reference }}
              </span>
              <p class="text-greek-md word-modal-sentence">
                @for (token of verse.tokens; track $index) {
                  <span
                    class="word-modal-context-token"
                    [class.word-modal-context-token--target]="
                      isTargetToken(token.lexiconId, $index)
                    "
                    [class.word-modal-context-token--with-translit]="showTransliteration()"
                  >
                    <span class="word-modal-context-surface"
                      >{{ token.surface }}{{ token.trailing ?? '' }}</span
                    >
                    @if (showTransliteration()) {
                      <span class="word-modal-context-translit">
                        {{ translit(token.transliteration) }}
                      </span>
                    }
                  </span>
                  {{ ' ' }}
                }
              </p>
            </section>
          }

          <!-- Familiarity Rating (1 to 4 for FSRS) -->
          <section class="word-modal-familiarity" aria-label="Nível de familiaridade">
            <div class="word-modal-familiarity-header">
              <span class="text-label-sm text-muted word-modal-section-label">
                Sua familiaridade (FSRS)
              </span>
              @if (activeOption(); as selected) {
                <span class="text-label-md word-modal-rated-feedback">
                  Registrado: {{ selected.level }} · {{ selected.label }}
                </span>
              }
            </div>

            <div class="word-modal-rating-grid" role="radiogroup" aria-label="Avaliar de 1 a 4">
              @for (option of familiarityOptions; track option.level) {
                <button
                  type="button"
                  role="radio"
                  class="word-modal-rating-btn"
                  [class]="'word-modal-rating-btn word-modal-rating-btn--level-' + option.level"
                  [class.word-modal-rating-btn--selected]="familiarity() === option.level"
                  [attr.aria-checked]="familiarity() === option.level"
                  (click)="familiaritySelected.emit(option.level)"
                >
                  <span class="text-mono-sm word-modal-rating-num">{{ option.level }}</span>
                  <span class="text-label-md word-modal-rating-label">{{ option.label }}</span>
                  <span class="text-body-sm word-modal-rating-hint">{{ option.shortHint }}</span>
                </button>
              }
            </div>
          </section>

          <!-- Layer 2 Toggle -->
          <div class="word-modal-divider">
            <span class="text-label-sm text-muted word-modal-section-label">
              Tradução e Gramática
            </span>
            <button
              type="button"
              class="word-modal-layer-toggle text-label-md"
              [attr.aria-expanded]="layer2Open()"
              (click)="toggleLayer2()"
            >
              <span>Camada 2</span>
              <span
                class="material-symbols-outlined word-modal-chevron"
                [class.word-modal-chevron--open]="layer2Open()"
                aria-hidden="true"
              >
                expand_more
              </span>
            </button>
          </div>

          @if (layer2Open()) {
            <div class="word-modal-layer2">
              <div class="kf-stack kf-stack--xs">
                <span class="text-title-md word-modal-translation">{{ word.translationPt }}</span>
                <p class="text-body-md text-muted">{{ word.grammarNote }}</p>
              </div>

              @if (contextVerse()?.translationPt; as verseTranslation) {
                <div class="word-modal-verse-translation">
                  <span class="text-label-sm text-muted word-modal-section-label">
                    Tradução de {{ contextVerse()!.reference }}
                  </span>
                  <p class="text-body-sm word-modal-verse-translation-text">
                    “{{ verseTranslation }}”
                  </p>
                </div>
              }
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: `
    .word-modal-backdrop {
      position: fixed;
      inset: 0;
      z-index: 30;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--gutter-lg);
      background-color: rgba(24, 24, 27, 0.4);
      overflow-y: auto;
      animation: kf-fade-in var(--duration-surface-enter) var(--ease-surface-enter);
    }

    .word-modal-panel {
      width: 100%;
      max-width: 36rem;
      max-height: calc(100dvh - 48px);
      overflow-y: auto;
      border-radius: var(--radius-xl);
      padding: var(--gutter-lg);
      display: flex;
      flex-direction: column;
      gap: 18px;
      animation: kf-scale-in var(--duration-popover) var(--ease-surface-enter);
    }

    .word-modal-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: var(--gutter-md);
    }

    .word-modal-identity {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .word-modal-audio {
      width: 44px;
      height: 44px;
      min-width: 44px;
      min-height: 44px;
      border-radius: var(--radius-full);
    }

    .word-modal-heading {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .word-modal-title-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: var(--gutter-sm);
    }

    .word-modal-lemma {
      line-height: 1.3;
      color: var(--color-on-surface);
    }

    .word-modal-new-badge {
      min-height: 22px;
      padding: 2px 8px;
      font-size: 11px;
    }

    .word-modal-translit {
      font-weight: 500;
    }

    .word-modal-close {
      border-radius: var(--radius-full);
      background-color: var(--color-surface-container-low);
      width: 36px;
      height: 36px;
      min-width: 36px;
      min-height: 36px;
    }

    .word-modal-context {
      background-color: var(--color-surface-container-low);
      border: var(--border-default);
      border-radius: var(--radius-lg);
      padding: 12px var(--gutter-md);
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .word-modal-sentence {
      color: var(--color-on-surface);
      line-height: 1.8;
    }

    .word-modal-context-token {
      display: inline;

      &--with-translit {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        vertical-align: top;
        margin-right: 4px;
        margin-bottom: 4px;
        line-height: 1.35;
      }

      &--target {
        background-color: var(--color-amber-soft);
        color: var(--color-on-amber-soft);
        border-radius: 6px;
        padding: 1px 5px;
        box-shadow: inset 0 -2px 0 var(--color-amber-accent);

        .word-modal-context-translit {
          color: var(--color-on-amber-soft);
          opacity: 0.85;
        }
      }
    }

    .word-modal-context-translit {
      font-family: var(--font-sans);
      font-size: 10px;
      font-weight: 500;
      line-height: 1.2;
      color: var(--color-on-surface-variant);
    }

    .word-modal-familiarity {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .word-modal-familiarity-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-sm);
    }

    .word-modal-rated-feedback {
      color: var(--color-success);
    }

    .word-modal-rating-grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: var(--gutter-sm);

      @media (max-width: 520px) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .word-modal-rating-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 10px 8px;
      border-radius: var(--radius-md);
      border: var(--border-default);
      border-bottom: 3px solid var(--color-surface-depth);
      background-color: var(--color-surface-container-lowest);
      color: var(--color-on-surface);
      cursor: pointer;
      transition:
        transform var(--duration-press) var(--ease-state-change),
        background-color var(--transition-state),
        border-color var(--transition-state),
        color var(--transition-state);

      &:hover {
        background-color: var(--color-surface-container-low);
      }

      &:active {
        transform: translateY(1px);
        border-bottom-width: 2px;
      }

      &--level-1.word-modal-rating-btn--selected {
        background-color: var(--color-amber-soft);
        color: var(--color-on-amber-soft);
        border-color: var(--color-amber-accent);
        border-bottom-color: var(--color-tertiary);
      }

      &--level-2.word-modal-rating-btn--selected {
        background-color: var(--color-secondary-soft);
        color: var(--color-on-secondary-soft);
        border-color: var(--color-secondary);
        border-bottom-color: var(--color-secondary-depth);
      }

      &--level-3.word-modal-rating-btn--selected {
        background-color: var(--color-primary-soft);
        color: var(--color-on-primary-soft);
        border-color: var(--color-primary);
        border-bottom-color: var(--color-primary-depth);
      }

      &--level-4.word-modal-rating-btn--selected {
        background-color: var(--color-success-soft);
        color: var(--color-on-success-soft);
        border-color: var(--color-success);
        border-bottom-color: var(--color-success-depth);
      }
    }

    .word-modal-rating-num {
      opacity: 0.75;
    }

    .word-modal-rating-label {
      line-height: 1.25;
    }

    .word-modal-rating-hint {
      font-size: 11px;
      line-height: 1.2;
      opacity: 0.78;
    }

    .word-modal-divider {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: 12px;
      border-top: var(--border-default);
    }

    .word-modal-section-label {
      text-transform: uppercase;
    }

    .word-modal-layer-toggle {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      background: transparent;
      border: 0;
      color: var(--color-primary);
      cursor: pointer;
      padding: 4px 6px;
      border-radius: var(--radius-sm);
      transition: background-color var(--transition-state);

      &:hover {
        background-color: var(--color-primary-soft);
      }
    }

    .word-modal-chevron {
      font-size: 18px;
      transition: transform var(--transition-state);

      &--open {
        transform: rotate(180deg);
      }
    }

    .word-modal-layer2 {
      background-color: var(--color-surface);
      border: var(--border-default);
      border-radius: var(--radius-lg);
      padding: var(--gutter-md);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .word-modal-translation {
      color: var(--color-on-surface);
    }

    .word-modal-verse-translation {
      padding-top: 10px;
      border-top: var(--border-default);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .word-modal-verse-translation-text {
      color: var(--color-on-surface);
      font-style: italic;
    }

    @keyframes kf-fade-in {
      from {
        opacity: 0;
      }
      to {
        opacity: 1;
      }
    }

    @keyframes kf-scale-in {
      from {
        opacity: 0;
        transform: translateY(6px) scale(0.98);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }
  `,
})
export class WordInspectorModalComponent {
  readonly entry = input<LexiconEntry | null>(null);
  readonly contextVerse = input<GuidedReadingVerse | null>(null);
  readonly clickedTokenIndex = input<number | null>(null);
  readonly pronunciation = input<PronunciationSystem>('koine');
  readonly showTransliteration = input(false);
  readonly isUnknown = input(false);
  readonly familiarity = input<FamiliarityLevel | null>(null);

  readonly closed = output<void>();
  readonly familiaritySelected = output<FamiliarityLevel>();
  readonly playAudio = output<LexiconEntry>();

  protected readonly familiarityOptions = FAMILIARITY_OPTIONS;
  protected readonly layer2Open = signal(false);

  protected readonly lemmaTransliteration = computed(() =>
    resolveTransliteration(this.entry()?.lemmaTransliteration, this.pronunciation()),
  );

  protected readonly activeOption = computed(() => {
    const current = this.familiarity();
    if (!current) return null;
    return this.familiarityOptions.find((o) => o.level === current) ?? null;
  });

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.entry()) {
      this.closed.emit();
    }
  }

  protected isTargetToken(lexiconId: string, index: number): boolean {
    const targetIdx = this.clickedTokenIndex();
    if (targetIdx !== null) return index === targetIdx;
    return lexiconId === this.entry()?.id;
  }

  protected translit(value: TransliterationValue | undefined): string {
    return resolveTransliteration(value, this.pronunciation());
  }

  protected onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closed.emit();
    }
  }

  protected toggleLayer2(): void {
    this.layer2Open.update((open) => !open);
  }
}

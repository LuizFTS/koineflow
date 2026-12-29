import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import { HubReadingPreview, PreviewWordToken } from '../../models/hub.models';

@Component({
  selector: 'app-hub-reading-preview',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="kf-card kf-card--xl hub-preview-card">
      <div class="hub-preview-header">
        <h2 class="text-title-lg hub-section-title">{{ preview().title }}</h2>
        <span class="kf-chip kf-chip--success hub-tabular">
          <span class="material-symbols-outlined hub-chip-icon" aria-hidden="true"> check </span>
          {{ preview().coveragePercent }}% vocabulário conhecido
        </span>
      </div>

      <div class="hub-preview-box">
        <div class="text-greek-display hub-preview-tokens">
          @for (token of preview().tokens; track token.id) {
            @if (token.lemmaDisplay) {
              <button
                type="button"
                class="hub-preview-word"
                [class.hub-preview-word--noun]="token.role === 'noun'"
                [class.hub-preview-word--verb]="token.role === 'verb'"
                [class.hub-preview-word--selected]="selectedPreviewWord()?.id === token.id"
                (click)="selectPreviewWord(token)"
              >
                {{ token.surface }}
              </button>
            } @else {
              <span>{{ token.surface }}</span>
            }
          }
        </div>

        @if (selectedPreviewWord(); as word) {
          <div class="hub-preview-popover" role="status" aria-live="polite">
            <div class="hub-popover-head">
              <span
                class="material-symbols-outlined hub-popover-icon"
                [class.hub-popover-icon--verb]="word.role === 'verb'"
                aria-hidden="true"
              >
                explore
              </span>
              <span class="text-greek-md hub-popover-lemma">{{ word.lemmaDisplay }}</span>
            </div>
            <span
              class="text-label-md"
              [class.text-primary]="word.role !== 'verb'"
              [class.text-secondary]="word.role === 'verb'"
            >
              {{ word.grammarLabel }}
            </span>
          </div>
        }

        <p class="text-body-md text-muted hub-no-margin">
          {{ preview().translationPt }}
        </p>
      </div>

      <div class="hub-preview-footer">
        <div class="hub-legend">
          <span class="hub-legend-item text-body-sm text-muted">
            <span class="hub-dot hub-dot--noun" aria-hidden="true"></span>
            Substantivos
          </span>
          <span class="hub-legend-item text-body-sm text-muted">
            <span class="hub-dot hub-dot--verb" aria-hidden="true"></span>
            Verbo
          </span>
        </div>

        <button type="button" class="kf-btn kf-btn--primary" (click)="togglePreviewAudio()">
          <span class="material-symbols-outlined" aria-hidden="true">
            {{ playingPreview() ? 'pause' : 'volume_up' }}
          </span>
          <span>
            {{ playingPreview() ? 'Reproduzindo áudio...' : 'Ouvir Leitura Natural' }}
          </span>
        </button>
      </div>
    </section>
  `,
  styleUrl: '../../styles/_hub-shared.scss',
  styles: `
    /* The host adds no box, so the hub grid lays out the inner elements directly. */
    :host {
      display: contents;
    }

    .hub-preview-card {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .hub-preview-header,
    .hub-preview-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);
    }

    .hub-chip-icon {
      font-size: 15px;
    }

    .hub-preview-box {
      background-color: var(--color-surface);
      border: var(--border-default);
      border-radius: var(--radius-md);
      padding: var(--gutter-lg);
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .hub-preview-tokens {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      color: var(--color-on-surface);
    }

    .hub-preview-word {
      font: inherit;
      padding: 2px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--color-outline-variant);
      background-color: var(--color-surface-container-lowest);
      cursor: pointer;
      transition:
        background-color var(--transition-state),
        border-color var(--transition-state);

      &--noun {
        border-color: var(--color-primary);
        color: var(--color-on-primary-soft);

        &:hover {
          background-color: var(--color-primary-soft);
        }
      }

      &--verb {
        border-color: var(--color-secondary);
        background-color: var(--color-secondary-soft);
        color: var(--color-on-secondary-soft);
      }

      &--selected.hub-preview-word--noun {
        border-width: 2px;
        background-color: var(--color-primary-soft);
      }

      &--selected.hub-preview-word--verb {
        border-width: 2px;
      }
    }

    .hub-preview-popover {
      background-color: var(--color-surface-container-lowest);
      border: var(--border-default);
      border-radius: var(--radius-md);
      padding: var(--gutter-md);
      max-width: 20rem;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .hub-popover-head {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .hub-popover-icon {
      font-size: 18px;
      color: var(--color-primary);

      &--verb {
        color: var(--color-secondary);
      }
    }

    .hub-popover-lemma {
      color: var(--color-on-surface);
    }

    .hub-legend {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .hub-legend-item {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .hub-dot {
      width: 10px;
      height: 10px;
      border-radius: var(--radius-full);

      &--noun {
        background-color: var(--color-noun);
      }

      &--verb {
        background-color: var(--color-verb);
      }
    }
  `,
})
export class HubReadingPreviewComponent {
  readonly preview = input.required<HubReadingPreview>();

  protected readonly playingPreview = signal(false);
  protected readonly selectedWordId = linkedSignal(() => this.preview().defaultSelectedWordId);

  protected readonly selectedPreviewWord = computed<PreviewWordToken | null>(() => {
    const id = this.selectedWordId();
    return this.preview().tokens.find((t) => t.id === id) ?? null;
  });

  protected selectPreviewWord(token: PreviewWordToken): void {
    this.selectedWordId.set(token.id);
  }

  protected togglePreviewAudio(): void {
    this.playingPreview.update((v) => !v);
  }
}

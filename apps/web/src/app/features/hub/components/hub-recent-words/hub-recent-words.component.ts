import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { HubRecentWord } from '../../models/hub.models';

@Component({
  selector: 'app-hub-recent-words',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="kf-card kf-card--xl hub-recent-card">
      <div class="hub-recent-head">
        <h2 class="text-title-md hub-section-title">Palavras Recentes</h2>
        <span class="material-symbols-outlined text-secondary" aria-hidden="true">
          record_voice_over
        </span>
      </div>

      <div class="hub-recent-chips">
        @for (word of words(); track word.id) {
          <button type="button" class="hub-recent-chip" (click)="playRecentWord(word.id)">
            <span class="text-greek-md hub-recent-greek">{{ word.greek }}</span>
            <span
              class="material-symbols-outlined hub-recent-audio"
              [class.hub-recent-audio--active]="activeAudioWordId() === word.id"
              aria-hidden="true"
            >
              volume_up
            </span>
          </button>
        }
      </div>

      <a
        routerLink="/review/daily-fsrs-1"
        class="kf-btn kf-btn--outline kf-btn--block hub-recent-cta"
      >
        Praticar Expressões Extras
      </a>
    </section>
  `,
  styleUrl: '../../styles/_hub-shared.scss',
  styles: `
    /* The host adds no box, so the hub grid lays out the inner elements directly. */
    :host {
      display: contents;
    }

    .hub-recent-card {
      background-color: var(--color-secondary-soft);
      border-color: var(--color-secondary-container);
      display: flex;
      flex-direction: column;
      gap: var(--gutter-md);
    }

    .hub-recent-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-sm);
    }

    .hub-recent-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .hub-recent-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: var(--radius-full);
      border: var(--border-default);
      background-color: var(--color-surface-container-lowest);
      color: var(--color-on-surface);
      cursor: pointer;
      transition: border-color var(--transition-state);

      &:hover {
        border-color: var(--color-secondary);
      }
    }

    .hub-recent-greek {
      line-height: 1.2;
    }

    .hub-recent-audio {
      font-size: 16px;
      color: var(--color-secondary);

      &--active {
        transform: scale(1.2);
      }
    }

    .hub-recent-cta {
      color: var(--color-secondary);
      border-color: var(--color-secondary-container);
      text-transform: uppercase;
      font-size: 12px;
    }
  `,
})
export class HubRecentWordsComponent {
  readonly words = input.required<HubRecentWord[]>();

  protected readonly activeAudioWordId = signal<string | null>(null);

  protected playRecentWord(wordId: string): void {
    this.activeAudioWordId.set(wordId);
  }
}

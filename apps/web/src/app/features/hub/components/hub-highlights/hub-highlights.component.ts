import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hub-highlights',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="hub-highlights-grid">
      <article class="kf-card kf-card--xl hub-highlight-card">
        <div class="kf-stack kf-stack--sm">
          <div class="hub-highlight-head">
            <div class="hub-highlight-icon hub-highlight-icon--amber">
              <span class="material-symbols-outlined hub-icon-filled" aria-hidden="true">
                lightbulb
              </span>
            </div>
            <h3 class="text-title-md hub-section-title">Descoberta de Padrão</h3>
          </div>
          <p class="text-body-md text-muted hub-no-margin">
            {{ patternDiscoveryText() }}
          </p>
        </div>
        <a routerLink="/reader/john-1-1-5" class="hub-text-link text-label-lg">
          <span>Ver resumo rápido</span>
          <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
        </a>
      </article>

      <article class="kf-card kf-card--xl hub-highlight-card">
        <div class="kf-stack kf-stack--sm">
          <div class="hub-highlight-head">
            <div class="hub-highlight-icon hub-highlight-icon--primary">
              <span class="material-symbols-outlined hub-icon-filled" aria-hidden="true">
                auto_stories
              </span>
            </div>
            <h3 class="text-title-md hub-section-title">Leitura Livre Desbloqueada</h3>
          </div>
          <p class="text-body-md text-muted hub-no-margin">
            Você já consegue ler {{ unlockedShortPassages() }} passagens curtas do Novo Testamento
            sem dicionário.
          </p>
        </div>
        <a routerLink="/reader/john-1-1-5" class="hub-text-link text-label-lg">
          <span>Explorar</span>
          <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
        </a>
      </article>
    </div>
  `,
  styleUrl: '../../styles/_hub-shared.scss',
  styles: `
    /* The host adds no box, so the hub grid lays out the inner elements directly. */
    :host {
      display: contents;
    }

    .hub-highlights-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--gutter-lg);

      @media (max-width: 640px) {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    .hub-highlight-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--gutter-md);
      height: 100%;
    }

    .hub-highlight-head {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .hub-highlight-icon {
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      display: grid;
      place-items: center;
      flex-shrink: 0;

      &--amber {
        background-color: var(--color-amber-soft);
        color: var(--color-on-amber-soft);
      }

      &--primary {
        background-color: var(--color-primary-soft);
        color: var(--color-on-primary-soft);
      }
    }

    .hub-text-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: var(--color-primary);
      text-decoration: none;

      &:hover {
        text-decoration: underline;
        text-underline-offset: 3px;
      }

      .material-symbols-outlined {
        font-size: 18px;
      }
    }
  `,
})
export class HubHighlightsComponent {
  readonly patternDiscoveryText = input.required<string>();
  readonly unlockedShortPassages = input.required<number>();
}

import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PronunciationSystem } from '../../../guided-reader/models/guided-reader.models';

@Component({
  selector: 'app-hub-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <aside class="kf-sidebar hub-sidebar">
      <div class="hub-sidebar-top">
        <a routerLink="/hub" class="hub-brand" aria-label="KoinéFlow — Início">
          <img
            src="/logo-horizontal.svg"
            alt="KoinéFlow"
            class="hub-logo"
            width="196"
            height="62"
          />
        </a>

        <nav aria-label="Navegação principal" class="hub-nav">
          <a routerLink="/hub" class="hub-nav-item hub-nav-item--active">
            <span class="material-symbols-outlined hub-icon-filled" aria-hidden="true">
              wb_sunny
            </span>
            <span class="text-label-lg">Hoje</span>
          </a>

          <button
            type="button"
            class="hub-nav-item hub-nav-item--btn"
            (click)="notifyComingSoon('Trilha de Módulos')"
          >
            <span class="material-symbols-outlined" aria-hidden="true">alt_route</span>
            <span class="text-body-md">Trilha de Módulos</span>
          </button>

          <a routerLink="/reader/john-1-1-5" class="hub-nav-item">
            <span class="material-symbols-outlined" aria-hidden="true">import_contacts</span>
            <span class="text-body-md">Leitor Bíblico</span>
          </a>

          <a routerLink="/review/daily-fsrs-1" class="hub-nav-item hub-nav-item--spread">
            <span class="hub-nav-label">
              <span class="material-symbols-outlined" aria-hidden="true">psychology</span>
              <span class="text-body-md">Treino de Memória</span>
            </span>
            <span class="kf-chip kf-chip--amber hub-nav-badge">
              {{ dueReviewCount() }}
            </span>
          </a>

          <button
            type="button"
            class="hub-nav-item hub-nav-item--btn"
            (click)="notifyComingSoon('Conquistas')"
          >
            <span class="material-symbols-outlined" aria-hidden="true">emoji_events</span>
            <span class="text-body-md">Conquistas</span>
          </button>
        </nav>

        @if (navHint(); as hint) {
          <p class="text-body-sm text-muted hub-nav-hint" role="status">{{ hint }}</p>
        }
      </div>

      <!-- Bottom Controls: Pronunciation Toggle & Sign Out -->
      <div class="hub-sidebar-bottom">
        <div class="hub-pron-card">
          <span class="text-label-sm text-muted hub-pron-label">Pronúncia</span>
          <div class="hub-pron-grid" role="radiogroup" aria-label="Modo de pronúncia">
            <button
              type="button"
              role="radio"
              class="hub-pron-btn text-label-md"
              [class.hub-pron-btn--active]="pronunciation() === 'koine'"
              [attr.aria-checked]="pronunciation() === 'koine'"
              (click)="pronunciationChange.emit('koine')"
            >
              Koinê
            </button>
            <button
              type="button"
              role="radio"
              class="hub-pron-btn text-label-md"
              [class.hub-pron-btn--active]="pronunciation() === 'erasmian'"
              [attr.aria-checked]="pronunciation() === 'erasmian'"
              (click)="pronunciationChange.emit('erasmian')"
            >
              Erasmiana
            </button>
          </div>
        </div>

        <a routerLink="/signin" class="kf-btn kf-btn--outline kf-btn--block kf-btn--sm">
          <span class="material-symbols-outlined" aria-hidden="true">arrow_back</span>
          <span>Voltar à Plataforma</span>
        </a>
      </div>
    </aside>
  `,
  styleUrl: '../../styles/_hub-shared.scss',
  styles: `
    /* The host adds no box, so the hub grid lays out the inner elements directly. */
    :host {
      display: contents;
    }

    .hub-sidebar {
      width: 256px;
      padding: 20px;
      justify-content: space-between;
      gap: var(--gutter-lg);

      @media (max-width: 900px) {
        width: 100%;
      }
    }

    .hub-sidebar-top {
      display: flex;
      flex-direction: column;
      gap: var(--gutter-lg);
    }

    .hub-brand {
      display: inline-flex;
      align-items: center;
      padding-inline: 4px;
      text-decoration: none;
    }

    .hub-logo {
      height: 52px;
      width: auto;
      max-width: 100%;
      display: block;
    }

    .hub-nav {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .hub-nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--radius-md);
      color: var(--color-on-surface-variant);
      text-decoration: none;
      transition:
        background-color var(--transition-state),
        color var(--transition-state);

      &:hover:not(.hub-nav-item--active) {
        background-color: var(--color-surface-container-low);
        color: var(--color-on-surface);
      }

      &--active {
        background-color: var(--color-primary-soft);
        color: var(--color-on-primary-soft);
      }

      &--spread {
        justify-content: space-between;
      }

      &--btn {
        border: 0;
        background: transparent;
        width: 100%;
        text-align: left;
        cursor: pointer;
      }

      .material-symbols-outlined {
        font-size: 20px;
      }
    }

    .hub-nav-label {
      display: inline-flex;
      align-items: center;
      gap: 12px;
    }

    .hub-nav-badge {
      min-height: 22px;
      padding: 2px 8px;
      font-variant-numeric: tabular-nums;
    }

    .hub-nav-hint {
      margin: 0;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      background-color: var(--color-surface-container-low);
    }

    .hub-sidebar-bottom {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding-top: var(--gutter-md);
      border-top: var(--border-default);
    }

    .hub-pron-card {
      background-color: var(--color-surface);
      border: var(--border-default);
      border-radius: var(--radius-md);
      padding: 12px;
      display: flex;
      flex-direction: column;
      gap: var(--gutter-sm);
    }

    .hub-pron-label {
      text-transform: uppercase;
    }

    .hub-pron-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px;
    }

    .hub-pron-btn {
      padding: 6px 8px;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;
      background: transparent;
      color: var(--color-on-surface-variant);
      cursor: pointer;
      transition:
        background-color var(--transition-state),
        border-color var(--transition-state),
        color var(--transition-state);

      &:hover:not(.hub-pron-btn--active) {
        background-color: var(--color-surface-container);
      }

      &--active {
        background-color: var(--color-surface-container-lowest);
        border-color: var(--color-primary);
        color: var(--color-primary);
      }
    }
  `,
})
export class HubSidebarComponent {
  readonly dueReviewCount = input.required<number>();
  readonly pronunciation = input.required<PronunciationSystem>();

  readonly pronunciationChange = output<PronunciationSystem>();

  protected readonly navHint = signal<string | null>(null);

  protected notifyComingSoon(sectionName: string): void {
    this.navHint.set(`${sectionName} estará disponível na próxima etapa.`);
  }
}

import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DailyStep } from '../../models/hub.models';

@Component({
  selector: 'app-hub-daily-plan',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="hub-hero">
      <div class="hub-hero-header">
        <div class="kf-stack kf-stack--xs">
          <span class="text-label-sm hub-hero-eyebrow">HUB DE ESTUDOS · HOJE</span>
          <h1 class="text-headline-lg hub-hero-title">{{ title() }}</h1>
        </div>
        <div class="hub-hero-xp">
          <span class="material-symbols-outlined hub-amber-filled" aria-hidden="true"> bolt </span>
          <span class="text-label-md hub-tabular">+{{ xpToday() }} XP HOJE</span>
        </div>
      </div>

      <div class="hub-steps-grid">
        @for (step of steps(); track step.id) {
          @if (step.status === 'active') {
            <div class="hub-step-card hub-step-card--active">
              <div class="hub-step-top">
                <span class="text-label-md hub-step-duration--active hub-tabular">
                  {{ step.durationLabel }}
                </span>
                <span class="hub-active-dot" aria-hidden="true"></span>
              </div>
              <div class="kf-stack kf-stack--xs">
                <h2 class="text-title-md hub-step-title">{{ step.title }}</h2>
                <p class="text-body-sm text-muted">{{ step.description }}</p>
              </div>
              <a
                [routerLink]="step.route"
                class="kf-btn kf-btn--secondary kf-btn--sm kf-btn--block hub-step-cta"
              >
                {{ step.ctaLabel ?? 'Continuar' }}
              </a>
            </div>
          } @else {
            <a [routerLink]="step.route" class="hub-step-card hub-step-card--link">
              <div class="hub-step-top">
                <span class="text-label-md text-muted hub-tabular">{{ step.durationLabel }}</span>
                @if (step.status === 'completed') {
                  <span class="kf-chip kf-chip--success hub-step-done-chip">
                    <span class="material-symbols-outlined" aria-hidden="true"> check_circle </span>
                    Concluído
                  </span>
                } @else {
                  <span
                    class="material-symbols-outlined text-muted hub-step-icon"
                    aria-hidden="true"
                  >
                    schedule
                  </span>
                }
              </div>
              <div class="kf-stack kf-stack--xs">
                <h2 class="text-title-md hub-step-title">{{ step.title }}</h2>
                <p class="text-body-sm text-muted">{{ step.description }}</p>
              </div>
            </a>
          }
        }
      </div>
    </section>
  `,
  styleUrl: '../../styles/_hub-shared.scss',
  styles: `
    /* The host adds no box, so the hub grid lays out the inner elements directly. */
    :host {
      display: contents;
    }

    .hub-hero {
      background: linear-gradient(135deg, var(--color-primary-container), var(--color-primary));
      color: var(--color-on-primary);
      border-radius: var(--radius-xl);
      padding: var(--gutter-lg);
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .hub-hero-header {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);
    }

    .hub-hero-eyebrow {
      color: var(--color-on-primary-container);
      text-transform: uppercase;
    }

    .hub-hero-title {
      color: var(--color-on-primary);
      margin: 0;
    }

    .hub-hero-xp {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border-radius: var(--radius-full);
      background-color: var(--color-surface-container-lowest);
      color: var(--color-on-surface);

      .material-symbols-outlined {
        font-size: 18px;
      }
    }

    .hub-amber-filled {
      color: var(--color-amber-accent);
      font-variation-settings: 'FILL' 1;
    }

    .hub-steps-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: var(--gutter-md);

      @media (max-width: 720px) {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    .hub-step-card {
      background-color: var(--color-surface-container-lowest);
      color: var(--color-on-surface);
      border-radius: var(--radius-md);
      padding: var(--gutter-md);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: var(--gutter-md);
      text-decoration: none;

      &--link {
        transition:
          background-color var(--transition-state),
          transform var(--duration-press) ease-out;

        &:hover {
          background-color: var(--color-surface);
          transform: translateY(-1px);
        }
      }

      &--active {
        box-shadow: 0 0 0 2px var(--color-amber-accent);
      }
    }

    .hub-step-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-sm);
    }

    .hub-step-duration--active {
      color: var(--color-secondary);
    }

    .hub-active-dot {
      width: 10px;
      height: 10px;
      border-radius: var(--radius-full);
      background-color: var(--color-secondary);
      flex-shrink: 0;
    }

    .hub-step-done-chip {
      min-height: 22px;
      padding: 2px 8px;
      font-size: 11px;

      .material-symbols-outlined {
        font-size: 14px;
      }
    }

    .hub-step-icon {
      font-size: 18px;
    }

    .hub-step-title {
      margin: 0;
      color: var(--color-on-surface);
    }

    .hub-step-cta {
      text-transform: uppercase;
      font-size: 12px;
    }
  `,
})
export class HubDailyPlanComponent {
  readonly title = input.required<string>();
  readonly xpToday = input.required<number>();
  readonly steps = input.required<DailyStep[]>();
}

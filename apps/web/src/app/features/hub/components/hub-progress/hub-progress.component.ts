import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { HubMetrics } from '../../models/hub.models';

@Component({
  selector: 'app-hub-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="kf-card kf-card--xl hub-metrics-strip">
      <div class="hub-metric-item">
        <span
          class="material-symbols-outlined hub-metric-icon hub-metric-icon--fire"
          aria-hidden="true"
        >
          local_fire_department
        </span>
        <span class="text-label-lg hub-tabular">{{ metrics().streakDays }} dias</span>
      </div>
      <div class="hub-metric-item">
        <span
          class="material-symbols-outlined hub-metric-icon hub-metric-icon--xp"
          aria-hidden="true"
        >
          monetization_on
        </span>
        <span class="text-label-lg hub-tabular">{{ metrics().xpTotal }}</span>
      </div>
      <div class="hub-metric-item">
        <span
          class="material-symbols-outlined hub-metric-icon hub-metric-icon--time"
          aria-hidden="true"
        >
          schedule
        </span>
        <span class="text-label-lg hub-tabular">
          {{ metrics().minutesDoneToday }}/{{ metrics().minutesGoalToday }} min
        </span>
      </div>
    </div>

    <!-- Circular NT Reach Gauge -->
    <section class="kf-card kf-card--xl hub-gauge-card">
      <h2 class="text-title-md hub-section-title">Seu Alcance no Novo Testamento</h2>

      <div class="hub-gauge-wrap">
        <svg class="hub-gauge-svg" viewBox="0 0 120 120" aria-hidden="true">
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="var(--color-outline-variant)"
            stroke-width="10"
          />
          <circle
            cx="60"
            cy="60"
            r="50"
            fill="none"
            stroke="var(--color-primary)"
            stroke-width="10"
            stroke-linecap="round"
            [attr.stroke-dasharray]="gaugeCircumference"
            [attr.stroke-dashoffset]="gaugeOffset()"
          />
        </svg>
        <span class="text-headline-lg hub-gauge-value hub-tabular">
          {{ metrics().ntReachPercent }}%
        </span>
      </div>

      <p class="text-body-sm text-muted hub-no-margin hub-tabular">
        {{ metrics().knownCoreWords }} de {{ metrics().totalCoreWords }} palavras essenciais
      </p>

      <div class="hub-gauge-note">
        <p class="text-label-md hub-no-margin">
          Você já reconhece {{ metrics().ntReachPercent }}% das palavras do Novo Testamento!
        </p>
      </div>
    </section>
  `,
  styleUrl: '../../styles/_hub-shared.scss',
  styles: `
    /* The host adds no box, so the hub grid lays out the inner elements directly. */
    :host {
      display: contents;
    }

    .hub-metrics-strip {
      padding: var(--gutter-md);
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      text-align: center;
    }

    .hub-metric-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding-inline: 8px;

      & + & {
        border-left: var(--border-default);
      }
    }

    .hub-metric-icon {
      font-size: 20px;

      &--fire {
        color: var(--color-secondary);
        font-variation-settings: 'FILL' 1;
      }

      &--xp {
        color: var(--color-amber-accent);
        font-variation-settings: 'FILL' 1;
      }

      &--time {
        color: var(--color-primary);
      }
    }

    .hub-gauge-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: var(--gutter-md);
    }

    .hub-gauge-wrap {
      position: relative;
      width: 128px;
      height: 128px;
      display: grid;
      place-items: center;
    }

    .hub-gauge-svg {
      width: 128px;
      height: 128px;
      transform: rotate(-90deg);
    }

    .hub-gauge-value {
      position: absolute;
      color: var(--color-on-surface);
    }

    .hub-gauge-note {
      width: 100%;
      padding: 12px;
      border-radius: var(--radius-sm);
      background-color: var(--color-primary-soft);
      color: var(--color-on-primary-soft);
    }
  `,
})
export class HubProgressComponent {
  readonly metrics = input.required<HubMetrics>();

  protected readonly gaugeCircumference = 2 * Math.PI * 50;

  protected readonly gaugeOffset = computed(() => {
    const pct = Math.min(100, Math.max(0, this.metrics().ntReachPercent));
    return this.gaugeCircumference * (1 - pct / 100);
  });
}

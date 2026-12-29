import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { PlaybackSpeed } from '../../models/guided-reader.models';

@Component({
  selector: 'app-reader-audio-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="audio-bar" role="region" aria-label="Controle de áudio sincronizado">
      <div class="audio-bar-inner kf-reading-container kf-reading-container--wide">
        <div class="audio-bar-status">
          <button
            type="button"
            class="audio-bar-play kf-btn kf-btn--primary kf-btn--icon"
            [attr.aria-label]="isPlaying() ? 'Pausar narração' : 'Reproduzir narração'"
            (click)="togglePlay.emit()"
          >
            <span class="material-symbols-outlined audio-bar-play-icon" aria-hidden="true">
              {{ isPlaying() ? 'pause' : 'play_arrow' }}
            </span>
          </button>

          <div class="audio-bar-meta">
            <span class="text-label-md audio-bar-label">Lendo: {{ currentReference() }}</span>
            <span class="text-mono-sm text-muted audio-bar-time">
              {{ formattedCurrent() }} / {{ formattedTotal() }}
            </span>
          </div>
        </div>

        <div class="audio-bar-waveform" role="group" aria-label="Linha do tempo do áudio">
          @for (peak of peaks(); track $index) {
            <button
              type="button"
              class="audio-bar-peak"
              [class.audio-bar-peak--active]="$index < activeBarCount()"
              [style.height.px]="barHeightPx(peak)"
              [attr.aria-label]="'Ir para ' + formatTimestamp(seekTimeForIndex($index))"
              (click)="seek.emit(seekTimeForIndex($index))"
            ></button>
          }
        </div>

        <div class="audio-bar-controls">
          <button
            type="button"
            class="audio-bar-control-btn text-mono-sm"
            aria-label="Alternar velocidade de reprodução"
            (click)="toggleSpeed.emit()"
          >
            {{ speed().toFixed(1) }}x
          </button>

          <button
            type="button"
            class="audio-bar-control-btn audio-bar-repeat text-label-md"
            (click)="repeatSentence.emit()"
          >
            <span class="material-symbols-outlined" aria-hidden="true">replay</span>
            <span>Repetir frase</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: `
    .audio-bar {
      position: fixed;
      inset-inline: 0;
      bottom: 0;
      z-index: 20;
      background-color: var(--color-surface-container-lowest);
      border-top: var(--border-default);
      padding: 14px var(--gutter-lg);
    }

    .audio-bar-inner {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);
    }

    .audio-bar-status {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .audio-bar-play {
      width: 44px;
      height: 44px;
      min-width: 44px;
      min-height: 44px;
      border-radius: var(--radius-full);
    }

    .audio-bar-play-icon {
      font-size: 22px;
      font-variation-settings: 'FILL' 1;
    }

    .audio-bar-meta {
      display: flex;
      flex-direction: column;
    }

    .audio-bar-label {
      color: var(--color-on-surface);
    }

    .audio-bar-time {
      font-variant-numeric: tabular-nums;
    }

    .audio-bar-waveform {
      flex: 1;
      max-width: 28rem;
      min-width: 140px;
      height: 32px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
    }

    .audio-bar-peak {
      width: 4px;
      padding: 0;
      border: 0;
      border-radius: var(--radius-full);
      background-color: var(--color-outline-variant);
      cursor: pointer;
      transition:
        background-color var(--transition-state),
        transform var(--duration-press) ease-out;

      &:hover {
        transform: scaleY(1.12);
      }

      &--active {
        background-color: var(--color-amber-accent);
      }
    }

    .audio-bar-controls {
      display: flex;
      align-items: center;
      gap: var(--gutter-sm);
    }

    .audio-bar-control-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 12px;
      border-radius: var(--radius-md);
      background-color: var(--color-surface-container-low);
      color: var(--color-on-surface);
      border: var(--border-default);
      cursor: pointer;
      font-variant-numeric: tabular-nums;
      transition: background-color var(--transition-state);

      &:hover {
        background-color: var(--color-surface-container);
      }
    }

    .audio-bar-repeat {
      .material-symbols-outlined {
        font-size: 16px;
      }
    }

    @media (max-width: 640px) {
      .audio-bar {
        padding: 12px var(--gutter-md);
      }

      .audio-bar-waveform {
        order: 3;
        max-width: 100%;
        width: 100%;
      }
    }
  `,
})
export class ReaderAudioBarComponent {
  readonly currentReference = input.required<string>();
  readonly currentTimeSeconds = input.required<number>();
  readonly totalDurationSeconds = input.required<number>();
  readonly peaks = input.required<number[]>();
  readonly isPlaying = input(false);
  readonly speed = input<PlaybackSpeed>(1.0);

  readonly togglePlay = output<void>();
  readonly toggleSpeed = output<void>();
  readonly repeatSentence = output<void>();
  readonly seek = output<number>();

  protected readonly formattedCurrent = computed(() =>
    this.formatTimestamp(this.currentTimeSeconds()),
  );

  protected readonly formattedTotal = computed(() =>
    this.formatTimestamp(this.totalDurationSeconds()),
  );

  protected readonly activeBarCount = computed(() => {
    const total = this.totalDurationSeconds();
    const count = this.peaks().length;
    if (total <= 0 || count === 0) return 0;
    const ratio = Math.min(1, Math.max(0, this.currentTimeSeconds() / total));
    return Math.round(ratio * count);
  });

  protected barHeightPx(peak: number): number {
    const clamped = Math.min(1, Math.max(0.25, peak));
    return Math.round(clamped * 32);
  }

  protected seekTimeForIndex(index: number): number {
    const count = this.peaks().length;
    if (count === 0) return 0;
    return (index / count) * this.totalDurationSeconds();
  }

  protected formatTimestamp(seconds: number): string {
    const safe = Math.max(0, Math.floor(seconds));
    const mins = Math.floor(safe / 60);
    const secs = safe % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
}

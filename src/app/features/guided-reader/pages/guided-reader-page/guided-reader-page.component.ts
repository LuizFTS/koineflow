import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { GuidedReaderViewComponent } from '../../components/guided-reader-view/guided-reader-view.component';
import { FamiliarityRatingEvent } from '../../models/guided-reader.models';
import { GuidedReaderService } from '../../services/guided-reader.service';

@Component({
  selector: 'app-guided-reader-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [GuidedReaderViewComponent],
  template: `
    @if (lesson(); as currentLesson) {
      <app-guided-reader-view
        [lesson]="currentLesson"
        (familiarityRated)="onFamiliarityRated($event)"
        (backClicked)="onBack()"
        (completed)="onComplete()"
      />
    } @else {
      <main class="reader-empty">
        <div class="kf-card kf-stack kf-stack--sm">
          <h1 class="text-headline-md">Lição não encontrada</h1>
          <p class="text-body-md text-muted">
            Não foi possível carregar o texto solicitado. Verifique o identificador da lição.
          </p>
        </div>
      </main>
    }
  `,
  styles: `
    .reader-empty {
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: var(--gutter-lg);
    }
  `,
})
export class GuidedReaderPageComponent {
  private readonly readerService = inject(GuidedReaderService);
  private readonly router = inject(Router);

  /** Route param bound automatically when withComponentInputBinding is enabled. */
  readonly lessonId = input<string>();

  /** Queued familiarity ratings ready to be sent to the backend FSRS endpoint. */
  protected readonly familiarityQueue = signal<FamiliarityRatingEvent[]>([]);

  protected readonly lesson = computed(() => {
    const id = this.lessonId() ?? this.readerService.getDefaultLessonId();
    return this.readerService.getLessonById(id);
  });

  protected onFamiliarityRated(event: FamiliarityRatingEvent): void {
    this.familiarityQueue.update((queue) => [...queue, event]);
  }

  protected onBack(): void {
    this.router.navigate(['/hub']);
  }

  protected onComplete(): void {
    this.router.navigate(['/review/daily-fsrs-1']);
  }
}

import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { ContextReviewViewComponent } from '../../components/context-review-view/context-review-view.component';
import { ReviewResultEvent } from '../../models/review.models';
import { ReviewService } from '../../services/review.service';

@Component({
  selector: 'app-review-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ContextReviewViewComponent],
  template: `
    @if (session(); as currentSession) {
      <app-context-review-view
        [session]="currentSession"
        (backClicked)="onBack()"
        (cardRated)="onCardRated($event)"
        (completed)="onComplete()"
      />
    } @else {
      <main class="review-empty">
        <div class="kf-card kf-stack kf-stack--sm">
          <h1 class="text-headline-md">Revisão não encontrada</h1>
          <p class="text-body-md text-muted">
            Não foi possível carregar a fila de revisão solicitada.
          </p>
        </div>
      </main>
    }
  `,
  styles: `
    .review-empty {
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: var(--gutter-lg);
    }
  `,
})
export class ReviewPageComponent {
  private readonly reviewService = inject(ReviewService);
  private readonly router = inject(Router);

  readonly sessionId = input<string>();

  protected readonly session = computed(() => {
    const id = this.sessionId() ?? this.reviewService.getDefaultSessionId();
    return this.reviewService.getSessionById(id);
  });

  protected onBack(): void {
    this.router.navigate(['/hub']);
  }

  protected onCardRated(event: ReviewResultEvent): void {
    this.reviewService.recordRating(event);
  }

  protected onComplete(): void {
    this.router.navigate(['/hub']);
  }
}

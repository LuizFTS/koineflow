import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { WarmupViewComponent } from '../../components/warmup-view/warmup-view.component';
import { WarmupAnswerEvent } from '../../models/warmup.models';
import { WarmupService } from '../../services/warmup.service';

@Component({
  selector: 'app-warmup-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [WarmupViewComponent],
  template: `
    @if (session(); as currentSession) {
      <app-warmup-view
        [session]="currentSession"
        (backClicked)="onBack()"
        (answerSubmitted)="onAnswerSubmitted($event)"
        (completed)="onComplete()"
      />
    } @else {
      <main class="warmup-empty">
        <div class="kf-card kf-stack kf-stack--sm">
          <h1 class="text-headline-md">Aquecimento não encontrado</h1>
          <p class="text-body-md text-muted">
            Não foi possível carregar a sessão solicitada. Verifique o identificador.
          </p>
        </div>
      </main>
    }
  `,
  styles: `
    .warmup-empty {
      min-height: 100dvh;
      display: grid;
      place-items: center;
      padding: var(--gutter-lg);
    }
  `,
})
export class WarmupPageComponent {
  private readonly warmupService = inject(WarmupService);
  private readonly router = inject(Router);

  readonly sessionId = input<string>();

  protected readonly session = computed(() => {
    const id = this.sessionId() ?? this.warmupService.getDefaultSessionId();
    return this.warmupService.getSessionById(id);
  });

  protected onBack(): void {
    this.router.navigate(['/hub']);
  }

  protected onAnswerSubmitted(_event: WarmupAnswerEvent): void {
    // Ready to persist answer progress to the backend.
  }

  protected onComplete(): void {
    this.router.navigate(['/reader/john-1-1-5']);
  }
}

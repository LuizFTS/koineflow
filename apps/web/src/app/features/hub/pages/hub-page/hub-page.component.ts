import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { PronunciationSystem } from '../../../guided-reader/models/guided-reader.models';
import { HubDailyPlanComponent } from '../../components/hub-daily-plan/hub-daily-plan.component';
import { HubHighlightsComponent } from '../../components/hub-highlights/hub-highlights.component';
import { HubProgressComponent } from '../../components/hub-progress/hub-progress.component';
import { HubReadingPreviewComponent } from '../../components/hub-reading-preview/hub-reading-preview.component';
import { HubRecentWordsComponent } from '../../components/hub-recent-words/hub-recent-words.component';
import { HubSidebarComponent } from '../../components/hub-sidebar/hub-sidebar.component';
import { HubService } from '../../services/hub.service';

@Component({
  selector: 'app-hub-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    HubDailyPlanComponent,
    HubHighlightsComponent,
    HubProgressComponent,
    HubReadingPreviewComponent,
    HubRecentWordsComponent,
    HubSidebarComponent,
  ],
  template: `
    <div class="kf-app-shell hub-shell">
      <app-hub-sidebar
        [dueReviewCount]="data().metrics.dueReviewCount"
        [pronunciation]="pronunciation()"
        (pronunciationChange)="pronunciation.set($event)"
      />

      <main class="kf-main hub-main">
        <div class="hub-grid">
          <div class="hub-primary-col">
            <app-hub-daily-plan
              [title]="data().heroTitle"
              [xpToday]="data().metrics.xpToday"
              [steps]="data().dailySteps"
            />
            <app-hub-reading-preview [preview]="data().readingPreview" />
            <app-hub-highlights
              [patternDiscoveryText]="data().metrics.patternDiscoveryText"
              [unlockedShortPassages]="data().metrics.unlockedShortPassages"
            />
          </div>

          <aside class="hub-aside-col">
            <app-hub-progress [metrics]="data().metrics" />
            <app-hub-recent-words [words]="data().recentWords" />
          </aside>
        </div>
      </main>
    </div>
  `,
  styles: `
    .hub-main {
      max-width: 72rem;
      width: 100%;
      margin-inline: auto;
    }

    .hub-grid {
      display: grid;
      grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
      gap: var(--gutter-lg);
      align-items: start;

      @media (max-width: 1024px) {
        grid-template-columns: minmax(0, 1fr);
      }
    }

    .hub-primary-col,
    .hub-aside-col {
      display: flex;
      flex-direction: column;
      gap: var(--gutter-lg);
    }
  `,
})
export class HubPageComponent {
  private readonly hubService = inject(HubService);

  protected readonly data = signal(this.hubService.getDashboardData());
  protected readonly pronunciation = signal<PronunciationSystem>('koine');
}

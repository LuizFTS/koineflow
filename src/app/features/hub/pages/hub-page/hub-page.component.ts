import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PronunciationSystem } from '../../../guided-reader/models/guided-reader.models';
import { PreviewWordToken } from '../../models/hub.models';
import { HubService } from '../../services/hub.service';

@Component({
  selector: 'app-hub-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="kf-app-shell hub-shell">
      <!-- Persistent Left Sidebar -->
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

            <button type="button" class="hub-nav-item hub-nav-item--btn" (click)="notifyComingSoon('Trilha de Módulos')">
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
                {{ data().metrics.dueReviewCount }}
              </span>
            </a>

            <button type="button" class="hub-nav-item hub-nav-item--btn" (click)="notifyComingSoon('Conquistas')">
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
                (click)="setPronunciation('koine')"
              >
                Koinê
              </button>
              <button
                type="button"
                role="radio"
                class="hub-pron-btn text-label-md"
                [class.hub-pron-btn--active]="pronunciation() === 'erasmian'"
                [attr.aria-checked]="pronunciation() === 'erasmian'"
                (click)="setPronunciation('erasmian')"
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

      <!-- Main Study Content -->
      <main class="kf-main hub-main">
        <div class="hub-grid">
          <!-- Center Column (8 cols) -->
          <div class="hub-primary-col">
            <!-- Hero Card: Roteiro de Hoje (15 min) -->
            <section class="hub-hero">
              <div class="hub-hero-header">
                <div class="kf-stack kf-stack--xs">
                  <span class="text-label-sm hub-hero-eyebrow">HUB DE ESTUDOS · HOJE</span>
                  <h1 class="text-headline-lg hub-hero-title">{{ data().heroTitle }}</h1>
                </div>
                <div class="hub-hero-xp">
                  <span class="material-symbols-outlined hub-amber-filled" aria-hidden="true">
                    bolt
                  </span>
                  <span class="text-label-md hub-tabular">+{{ data().metrics.xpToday }} XP HOJE</span>
                </div>
              </div>

              <div class="hub-steps-grid">
                @for (step of data().dailySteps; track step.id) {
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
                      <a [routerLink]="step.route" class="kf-btn kf-btn--secondary kf-btn--sm kf-btn--block hub-step-cta">
                        {{ step.ctaLabel ?? 'Continuar' }}
                      </a>
                    </div>
                  } @else {
                    <a [routerLink]="step.route" class="hub-step-card hub-step-card--link">
                      <div class="hub-step-top">
                        <span class="text-label-md text-muted hub-tabular">{{ step.durationLabel }}</span>
                        @if (step.status === 'completed') {
                          <span class="kf-chip kf-chip--success hub-step-done-chip">
                            <span class="material-symbols-outlined" aria-hidden="true">
                              check_circle
                            </span>
                            Concluído
                          </span>
                        } @else {
                          <span class="material-symbols-outlined text-muted hub-step-icon" aria-hidden="true">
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

            <!-- Interactive Passage Preview -->
            <section class="kf-card kf-card--xl hub-preview-card">
              <div class="hub-preview-header">
                <h2 class="text-title-lg hub-section-title">{{ data().readingPreview.title }}</h2>
                <span class="kf-chip kf-chip--success hub-tabular">
                  <span class="material-symbols-outlined hub-chip-icon" aria-hidden="true">
                    check
                  </span>
                  {{ data().readingPreview.coveragePercent }}% vocabulário conhecido
                </span>
              </div>

              <div class="hub-preview-box">
                <div class="text-greek-display hub-preview-tokens">
                  @for (token of data().readingPreview.tokens; track token.id) {
                    @if (token.lemmaDisplay) {
                      <button
                        type="button"
                        class="hub-preview-word"
                        [class.hub-preview-word--noun]="token.role === 'noun'"
                        [class.hub-preview-word--verb]="token.role === 'verb'"
                        [class.hub-preview-word--selected]="selectedPreviewWord()?.id === token.id"
                        (click)="selectPreviewWord(token)"
                      >
                        {{ token.surface }}
                      </button>
                    } @else {
                      <span>{{ token.surface }}</span>
                    }
                  }
                </div>

                @if (selectedPreviewWord(); as word) {
                  <div class="hub-preview-popover" role="status" aria-live="polite">
                    <div class="hub-popover-head">
                      <span
                        class="material-symbols-outlined hub-popover-icon"
                        [class.hub-popover-icon--verb]="word.role === 'verb'"
                        aria-hidden="true"
                      >
                        explore
                      </span>
                      <span class="text-greek-md hub-popover-lemma">{{ word.lemmaDisplay }}</span>
                    </div>
                    <span
                      class="text-label-md"
                      [class.text-primary]="word.role !== 'verb'"
                      [class.text-secondary]="word.role === 'verb'"
                    >
                      {{ word.grammarLabel }}
                    </span>
                  </div>
                }

                <p class="text-body-md text-muted hub-no-margin">
                  {{ data().readingPreview.translationPt }}
                </p>
              </div>

              <div class="hub-preview-footer">
                <div class="hub-legend">
                  <span class="hub-legend-item text-body-sm text-muted">
                    <span class="hub-dot hub-dot--noun" aria-hidden="true"></span>
                    Substantivos
                  </span>
                  <span class="hub-legend-item text-body-sm text-muted">
                    <span class="hub-dot hub-dot--verb" aria-hidden="true"></span>
                    Verbo
                  </span>
                </div>

                <button type="button" class="kf-btn kf-btn--primary" (click)="togglePreviewAudio()">
                  <span class="material-symbols-outlined" aria-hidden="true">
                    {{ playingPreview() ? 'pause' : 'volume_up' }}
                  </span>
                  <span>
                    {{ playingPreview() ? 'Reproduzindo áudio...' : 'Ouvir Leitura Natural' }}
                  </span>
                </button>
              </div>
            </section>

            <!-- Discovery & Unlocked Free Reading Cards -->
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
                    {{ data().metrics.patternDiscoveryText }}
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
                    Você já consegue ler {{ data().metrics.unlockedShortPassages }} passagens curtas
                    do Novo Testamento sem dicionário.
                  </p>
                </div>
                <a routerLink="/reader/john-1-1-5" class="hub-text-link text-label-lg">
                  <span>Explorar</span>
                  <span class="material-symbols-outlined" aria-hidden="true">arrow_forward</span>
                </a>
              </article>
            </div>
          </div>

          <!-- Right Progress Column (4 cols) -->
          <aside class="hub-aside-col">
            <!-- Top Metrics Strip -->
            <div class="kf-card kf-card--xl hub-metrics-strip">
              <div class="hub-metric-item">
                <span class="material-symbols-outlined hub-metric-icon hub-metric-icon--fire" aria-hidden="true">
                  local_fire_department
                </span>
                <span class="text-label-lg hub-tabular">{{ data().metrics.streakDays }} dias</span>
              </div>
              <div class="hub-metric-item">
                <span class="material-symbols-outlined hub-metric-icon hub-metric-icon--xp" aria-hidden="true">
                  monetization_on
                </span>
                <span class="text-label-lg hub-tabular">{{ data().metrics.xpTotal }}</span>
              </div>
              <div class="hub-metric-item">
                <span class="material-symbols-outlined hub-metric-icon hub-metric-icon--time" aria-hidden="true">
                  schedule
                </span>
                <span class="text-label-lg hub-tabular">
                  {{ data().metrics.minutesDoneToday }}/{{ data().metrics.minutesGoalToday }} min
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
                  {{ data().metrics.ntReachPercent }}%
                </span>
              </div>

              <p class="text-body-sm text-muted hub-no-margin hub-tabular">
                {{ data().metrics.knownCoreWords }} de {{ data().metrics.totalCoreWords }} palavras
                essenciais
              </p>

              <div class="hub-gauge-note">
                <p class="text-label-md hub-no-margin">
                  Você já reconhece {{ data().metrics.ntReachPercent }}% das palavras do Novo
                  Testamento!
                </p>
              </div>
            </section>

            <!-- Recent Words Card -->
            <section class="kf-card kf-card--xl hub-recent-card">
              <div class="hub-recent-head">
                <h2 class="text-title-md hub-section-title">Palavras Recentes</h2>
                <span class="material-symbols-outlined text-secondary" aria-hidden="true">
                  record_voice_over
                </span>
              </div>

              <div class="hub-recent-chips">
                @for (word of data().recentWords; track word.id) {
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

              <a routerLink="/review/daily-fsrs-1" class="kf-btn kf-btn--outline kf-btn--block hub-recent-cta">
                Praticar Expressões Extras
              </a>
            </section>
          </aside>
        </div>
      </main>
    </div>
  `,
  styles: `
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
      transition: background-color var(--transition-state), color var(--transition-state);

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
        transition: background-color var(--transition-state), transform var(--duration-press) ease-out;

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

    .hub-preview-card {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .hub-preview-header,
    .hub-preview-footer {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--gutter-md);
    }

    .hub-section-title {
      margin: 0;
      color: var(--color-on-surface);
    }

    .hub-chip-icon {
      font-size: 15px;
    }

    .hub-preview-box {
      background-color: var(--color-surface);
      border: var(--border-default);
      border-radius: var(--radius-md);
      padding: var(--gutter-lg);
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .hub-preview-tokens {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 12px;
      color: var(--color-on-surface);
    }

    .hub-preview-word {
      font: inherit;
      padding: 2px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--color-outline-variant);
      background-color: var(--color-surface-container-lowest);
      cursor: pointer;
      transition: background-color var(--transition-state), border-color var(--transition-state);

      &--noun {
        border-color: var(--color-primary);
        color: var(--color-on-primary-soft);

        &:hover {
          background-color: var(--color-primary-soft);
        }
      }

      &--verb {
        border-color: var(--color-secondary);
        background-color: var(--color-secondary-soft);
        color: var(--color-on-secondary-soft);
      }

      &--selected.hub-preview-word--noun {
        border-width: 2px;
        background-color: var(--color-primary-soft);
      }

      &--selected.hub-preview-word--verb {
        border-width: 2px;
      }
    }

    .hub-preview-popover {
      background-color: var(--color-surface-container-lowest);
      border: var(--border-default);
      border-radius: var(--radius-md);
      padding: var(--gutter-md);
      max-width: 20rem;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .hub-popover-head {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .hub-popover-icon {
      font-size: 18px;
      color: var(--color-primary);

      &--verb {
        color: var(--color-secondary);
      }
    }

    .hub-popover-lemma {
      color: var(--color-on-surface);
    }

    .hub-legend {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .hub-legend-item {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .hub-dot {
      width: 10px;
      height: 10px;
      border-radius: var(--radius-full);

      &--noun {
        background-color: var(--color-noun);
      }

      &--verb {
        background-color: var(--color-verb);
      }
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

    .hub-tabular {
      font-variant-numeric: tabular-nums;
    }

    .hub-no-margin {
      margin: 0;
    }

    .hub-icon-filled {
      font-variation-settings: 'FILL' 1;
    }

    .material-symbols-outlined {
      display: inline-block;
      width: 1em;
      height: 1em;
      line-height: 1 !important;
      overflow: hidden;
      white-space: nowrap;
      vertical-align: middle;
    }
  `,
})
export class HubPageComponent {
  private readonly hubService = inject(HubService);

  protected readonly data = signal(this.hubService.getDashboardData());
  protected readonly pronunciation = signal<PronunciationSystem>('koine');
  protected readonly playingPreview = signal(false);
  protected readonly navHint = signal<string | null>(null);
  protected readonly activeAudioWordId = signal<string | null>(null);
  protected readonly selectedWordId = signal<string>(
    this.data().readingPreview.defaultSelectedWordId
  );

  protected readonly gaugeCircumference = 2 * Math.PI * 50;

  protected readonly gaugeOffset = computed(() => {
    const pct = Math.min(100, Math.max(0, this.data().metrics.ntReachPercent));
    return this.gaugeCircumference * (1 - pct / 100);
  });

  protected readonly selectedPreviewWord = computed<PreviewWordToken | null>(() => {
    const id = this.selectedWordId();
    return this.data().readingPreview.tokens.find((t) => t.id === id) ?? null;
  });

  protected selectPreviewWord(token: PreviewWordToken): void {
    this.selectedWordId.set(token.id);
  }

  protected setPronunciation(system: PronunciationSystem): void {
    this.pronunciation.set(system);
  }

  protected togglePreviewAudio(): void {
    this.playingPreview.update((v) => !v);
  }

  protected playRecentWord(wordId: string): void {
    this.activeAudioWordId.set(wordId);
  }

  protected notifyComingSoon(sectionName: string): void {
    this.navHint.set(`${sectionName} estará disponível na próxima etapa.`);
  }
}

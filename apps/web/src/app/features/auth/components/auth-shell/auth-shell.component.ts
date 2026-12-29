import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-auth-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="auth-page">
      <main class="auth-container">
        <div class="auth-brand">
          <img
            src="/logo-horizontal.svg"
            alt="KoinéFlow"
            class="auth-logo"
            width="280"
            height="88"
          />
          <ng-content select="[auth-tagline]" />
        </div>

        <section class="kf-card kf-card--xl auth-card" [attr.aria-label]="title()">
          <header class="auth-card-header">
            <h1 class="text-headline-md auth-title">{{ title() }}</h1>
            <p class="text-body-md text-muted">{{ subtitle() }}</p>
          </header>

          <ng-content />
        </section>

        <div class="auth-footer">
          <ng-content select="[auth-footer]" />
        </div>
      </main>
    </div>
  `,
  styles: `
    .auth-page {
      min-height: 100dvh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: var(--gutter-lg);
      background-color: var(--color-surface);
    }

    .auth-container {
      width: 100%;
      max-width: 28rem;
      display: flex;
      flex-direction: column;
      gap: var(--gutter-lg);
    }

    .auth-brand {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 10px;
    }

    .auth-logo {
      display: block;
      height: 76px;
      width: auto;
      max-width: 100%;
      object-fit: contain;
    }

    .auth-card {
      padding: var(--gutter-xl);
      display: flex;
      flex-direction: column;
      gap: var(--gutter-lg);

      @media (max-width: 480px) {
        padding: var(--gutter-lg);
      }
    }

    .auth-card-header {
      display: flex;
      flex-direction: column;
      gap: var(--gutter-xs);
    }

    .auth-title {
      color: var(--color-on-surface);
    }

    .auth-footer {
      text-align: center;
      color: var(--color-on-surface-variant);
    }
  `,
})
export class AuthShellComponent {
  readonly title = input.required<string>();
  readonly subtitle = input.required<string>();
}

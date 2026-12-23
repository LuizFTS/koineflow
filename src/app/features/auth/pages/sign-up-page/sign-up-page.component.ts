import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PronunciationSystem } from '../../../guided-reader/models/guided-reader.models';
import { AuthShellComponent } from '../../components/auth-shell/auth-shell.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sign-up-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, AuthShellComponent],
  template: `
    <app-auth-shell
      title="Crie sua conta"
      subtitle="Comece a ler Grego Koiné de forma natural desde o primeiro dia."
    >
      <span auth-tagline class="kf-chip kf-chip--success signup-tagline">
        <span class="material-symbols-outlined" aria-hidden="true">schedule</span>
        15 minutos por dia no Novo Testamento
      </span>

      <form class="auth-form" [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
        <div class="auth-field">
          <label for="signup-name" class="text-label-md auth-label">Nome completo</label>
          <input
            id="signup-name"
            type="text"
            formControlName="fullName"
            autocomplete="name"
            placeholder="Lucas Almeida"
            class="auth-input"
            [class.auth-input--invalid]="isInvalid('fullName')"
          />
          @if (isInvalid('fullName')) {
            <span class="text-body-sm auth-error">Informe seu nome completo.</span>
          }
        </div>

        <div class="auth-field">
          <label for="signup-email" class="text-label-md auth-label">E-mail</label>
          <input
            id="signup-email"
            type="email"
            formControlName="email"
            autocomplete="email"
            placeholder="lucas@exemplo.com"
            class="auth-input"
            [class.auth-input--invalid]="isInvalid('email')"
          />
          @if (isInvalid('email')) {
            <span class="text-body-sm auth-error">Informe um e-mail válido.</span>
          }
        </div>

        <div class="auth-field">
          <label for="signup-password" class="text-label-md auth-label">Senha</label>
          <div class="auth-input-wrap">
            <input
              id="signup-password"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="password"
              autocomplete="new-password"
              placeholder="Mínimo de 8 caracteres"
              class="auth-input auth-input--password"
              [class.auth-input--invalid]="isInvalid('password')"
            />
            <button
              type="button"
              class="auth-password-toggle"
              [attr.aria-label]="showPassword() ? 'Ocultar senha' : 'Mostrar senha'"
              [attr.aria-pressed]="showPassword()"
              (click)="togglePassword()"
            >
              <span class="material-symbols-outlined" aria-hidden="true">
                {{ showPassword() ? 'visibility_off' : 'visibility' }}
              </span>
            </button>
          </div>
          @if (isInvalid('password')) {
            <span class="text-body-sm auth-error">A senha deve ter pelo menos 8 caracteres.</span>
          }
        </div>

        <div class="auth-field">
          <span class="text-label-md auth-label">Pronúncia preferida</span>
          <div
            class="signup-pron-grid"
            role="radiogroup"
            aria-label="Preferência de pronúncia"
          >
            <button
              type="button"
              role="radio"
              class="signup-pron-btn text-label-md"
              [class.signup-pron-btn--active]="preferredPronunciation() === 'koine'"
              [attr.aria-checked]="preferredPronunciation() === 'koine'"
              (click)="selectPronunciation('koine')"
            >
              Koinê (Restaurada)
            </button>
            <button
              type="button"
              role="radio"
              class="signup-pron-btn text-label-md"
              [class.signup-pron-btn--active]="preferredPronunciation() === 'erasmian'"
              [attr.aria-checked]="preferredPronunciation() === 'erasmian'"
              (click)="selectPronunciation('erasmian')"
            >
              Erasmiana
            </button>
          </div>
        </div>

        <button type="submit" class="kf-btn kf-btn--primary kf-btn--lg kf-btn--block auth-submit">
          <span>Criar conta gratuita</span>
        </button>
      </form>

      <div class="auth-divider" aria-hidden="true">
        <span class="auth-divider-line"></span>
        <span class="text-label-sm text-muted auth-divider-label">ou</span>
        <span class="auth-divider-line"></span>
      </div>

      <button
        type="button"
        class="kf-btn kf-btn--outline kf-btn--block"
        (click)="onGoogleSignUp()"
      >
        <span class="material-symbols-outlined auth-google-icon" aria-hidden="true">
          account_circle
        </span>
        <span>Cadastrar com Google</span>
      </button>

      <p auth-footer class="text-body-md">
        Já tem uma conta?
        <a routerLink="/signin" class="text-label-lg auth-link auth-switch-link">Entrar</a>
      </p>
    </app-auth-shell>
  `,
  styles: `
    @use '../../styles/auth-form';

    .signup-tagline {
      .material-symbols-outlined {
        font-size: 16px;
      }
    }

    .signup-pron-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: var(--gutter-sm);
    }

    .signup-pron-btn {
      padding: 10px 12px;
      border-radius: var(--radius-md);
      border: var(--border-default);
      background-color: var(--color-surface);
      color: var(--color-on-surface-variant);
      cursor: pointer;
      transition:
        background-color var(--transition-state),
        border-color var(--transition-state),
        color var(--transition-state);

      &:hover:not(.signup-pron-btn--active) {
        background-color: var(--color-surface-container-low);
        color: var(--color-on-surface);
      }

      &--active {
        background-color: var(--color-primary-soft);
        border-color: var(--color-primary);
        color: var(--color-on-primary-soft);
      }
    }
  `,
})
export class SignUpPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly preferredPronunciation = signal<PronunciationSystem>('koine');

  protected readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected isInvalid(controlName: 'fullName' | 'email' | 'password'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  protected selectPronunciation(system: PronunciationSystem): void {
    this.preferredPronunciation.set(system);
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.authService.signUp({
      ...this.form.getRawValue(),
      preferredPronunciation: this.preferredPronunciation(),
    });
    this.router.navigate(['/hub']);
  }

  protected onGoogleSignUp(): void {
    this.authService.signInWithGoogle();
    this.router.navigate(['/hub']);
  }
}

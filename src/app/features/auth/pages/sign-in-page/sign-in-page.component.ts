import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthShellComponent } from '../../components/auth-shell/auth-shell.component';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-sign-in-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, AuthShellComponent],
  template: `
    <app-auth-shell
      title="Entrar na sua conta"
      subtitle="Retome sua sessão diária de 15 minutos no ponto em que parou."
    >
      <span auth-tagline class="text-greek-md text-primary">ἐν ἀρχῇ ἦν ὁ λόγος</span>

      <form class="auth-form" [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
        <div class="auth-field">
          <label for="signin-email" class="text-label-md auth-label">E-mail</label>
          <input
            id="signin-email"
            type="email"
            formControlName="email"
            autocomplete="email"
            placeholder="voce@exemplo.com"
            class="auth-input"
            [class.auth-input--invalid]="isInvalid('email')"
          />
          @if (isInvalid('email')) {
            <span class="text-body-sm auth-error">Informe um e-mail válido.</span>
          }
        </div>

        <div class="auth-field">
          <div class="auth-label-row">
            <label for="signin-password" class="text-label-md auth-label">Senha</label>
            <a href="#" class="text-label-md auth-link" (click)="onForgotPassword($event)">
              Esqueci minha senha
            </a>
          </div>
          <div class="auth-input-wrap">
            <input
              id="signin-password"
              [type]="showPassword() ? 'text' : 'password'"
              formControlName="password"
              autocomplete="current-password"
              placeholder="Sua senha"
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
            <span class="text-body-sm auth-error">Digite sua senha para entrar.</span>
          }
        </div>

        @if (forgotHintVisible()) {
          <p class="text-body-sm text-muted">
            Recuperação de senha será conectada quando o backend estiver disponível.
          </p>
        }

        <button type="submit" class="kf-btn kf-btn--primary kf-btn--lg kf-btn--block auth-submit">
          <span>Entrar e estudar</span>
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
        (click)="onGoogleSignIn()"
      >
        <span class="material-symbols-outlined auth-google-icon" aria-hidden="true">
          account_circle
        </span>
        <span>Continuar com Google</span>
      </button>

      <p auth-footer class="text-body-md">
        Ainda não tem conta?
        <a routerLink="/signup" class="text-label-lg auth-link auth-switch-link">
          Criar conta gratuita
        </a>
      </p>
    </app-auth-shell>
  `,
  styleUrl: '../../styles/_auth-form.scss',
})
export class SignInPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly showPassword = signal(false);
  protected readonly forgotHintVisible = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  protected isInvalid(controlName: 'email' | 'password'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  protected togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  protected onForgotPassword(event: Event): void {
    event.preventDefault();
    this.forgotHintVisible.set(true);
  }

  protected onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.authService.signIn(this.form.getRawValue());
    this.router.navigate(['/hub']);
  }

  protected onGoogleSignIn(): void {
    this.authService.signInWithGoogle();
    this.router.navigate(['/hub']);
  }
}

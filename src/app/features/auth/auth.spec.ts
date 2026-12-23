import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { SignInPageComponent } from './pages/sign-in-page/sign-in-page.component';
import { SignUpPageComponent } from './pages/sign-up-page/sign-up-page.component';
import { AuthService } from './services/auth.service';

describe('Auth screens', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SignInPageComponent, SignUpPageComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders Sign In with horizontal SVG logo and toggles password visibility', async () => {
    const fixture = TestBed.createComponent(SignInPageComponent);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const logo = el.querySelector<HTMLImageElement>('img.auth-logo');
    const passwordInput = el.querySelector<HTMLInputElement>('#signin-password');
    const toggleBtn = el.querySelector<HTMLButtonElement>('.auth-password-toggle');

    expect(logo?.getAttribute('src')).toBe('/logo-horizontal.svg');
    expect(el.textContent).toContain('Entrar na sua conta');
    expect(el.textContent).toContain('ἐν ἀρχῇ ἦν ὁ λόγος');
    expect(passwordInput?.type).toBe('password');

    toggleBtn?.click();
    await fixture.whenStable();
    expect(passwordInput?.type).toBe('text');
  });

  it('renders Sign Up with pronunciation toggle and stores user on submit', async () => {
    const fixture = TestBed.createComponent(SignUpPageComponent);
    const authService = TestBed.inject(AuthService);
    await fixture.whenStable();

    const el = fixture.nativeElement as HTMLElement;
    const logo = el.querySelector<HTMLImageElement>('img.auth-logo');
    expect(logo?.getAttribute('src')).toBe('/logo-horizontal.svg');
    expect(el.textContent).toContain('Crie sua conta');
    expect(el.textContent).toContain('15 minutos por dia no Novo Testamento');

    const radioButtons = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
    expect(radioButtons[0]?.getAttribute('aria-checked')).toBe('true');

    radioButtons[1]?.click();
    await fixture.whenStable();
    expect(radioButtons[1]?.getAttribute('aria-checked')).toBe('true');

    const nameInput = el.querySelector<HTMLInputElement>('#signup-name')!;
    const emailInput = el.querySelector<HTMLInputElement>('#signup-email')!;
    const passwordInput = el.querySelector<HTMLInputElement>('#signup-password')!;

    nameInput.value = 'Lucas Almeida';
    nameInput.dispatchEvent(new Event('input'));
    emailInput.value = 'lucas@exemplo.com';
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'senha1234';
    passwordInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    el.querySelector<HTMLFormElement>('form')?.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(authService.currentUser()).toMatchObject({
      fullName: 'Lucas Almeida',
      email: 'lucas@exemplo.com',
      preferredPronunciation: 'erasmian',
    });
    expect(navSpy).toHaveBeenCalledWith(['/hub']);
  });
});

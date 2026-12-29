import { Injectable, computed, signal } from '@angular/core';
import { AuthUser, SignInPayload, SignUpPayload } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly userState = signal<AuthUser | null>(null);

  readonly currentUser = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => this.userState() !== null);

  signIn(payload: SignInPayload): AuthUser {
    const user: AuthUser = {
      id: 'mock-user-1',
      fullName: payload.email.split('@')[0] || 'Estudante',
      email: payload.email.trim(),
      preferredPronunciation: 'koine',
    };
    this.userState.set(user);
    return user;
  }

  signUp(payload: SignUpPayload): AuthUser {
    const user: AuthUser = {
      id: 'mock-user-1',
      fullName: payload.fullName.trim(),
      email: payload.email.trim(),
      preferredPronunciation: payload.preferredPronunciation,
    };
    this.userState.set(user);
    return user;
  }

  signInWithGoogle(): AuthUser {
    const user: AuthUser = {
      id: 'mock-google-user',
      fullName: 'Lucas Almeida',
      email: 'lucas@exemplo.com',
      preferredPronunciation: 'koine',
    };
    this.userState.set(user);
    return user;
  }

  signOut(): void {
    this.userState.set(null);
  }
}

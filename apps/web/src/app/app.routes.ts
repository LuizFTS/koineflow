import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'hub',
  },
  {
    path: 'hub',
    title: 'KoinéFlow — Hub de Estudos (Hoje)',
    loadComponent: () =>
      import('./features/hub/pages/hub-page/hub-page.component').then((m) => m.HubPageComponent),
  },
  {
    path: 'signin',
    title: 'KoinéFlow — Entrar',
    loadComponent: () =>
      import('./features/auth/pages/sign-in-page/sign-in-page.component').then(
        (m) => m.SignInPageComponent,
      ),
  },
  {
    path: 'signup',
    title: 'KoinéFlow — Criar Conta',
    loadComponent: () =>
      import('./features/auth/pages/sign-up-page/sign-up-page.component').then(
        (m) => m.SignUpPageComponent,
      ),
  },
  {
    path: 'warmup',
    pathMatch: 'full',
    redirectTo: 'warmup/daily-circling-1',
  },
  {
    path: 'warmup/:sessionId',
    title: 'KoinéFlow — Aquecimento Visual & Circling',
    loadComponent: () =>
      import('./features/warmup/pages/warmup-page/warmup-page.component').then(
        (m) => m.WarmupPageComponent,
      ),
  },
  {
    path: 'reader/:lessonId',
    title: 'KoinéFlow — Leitor Guiado',
    loadComponent: () =>
      import('./features/guided-reader/pages/guided-reader-page/guided-reader-page.component').then(
        (m) => m.GuidedReaderPageComponent,
      ),
  },
  {
    path: 'review',
    pathMatch: 'full',
    redirectTo: 'review/daily-fsrs-1',
  },
  {
    path: 'review/:sessionId',
    title: 'KoinéFlow — Fixação em Contexto',
    loadComponent: () =>
      import('./features/review/pages/review-page/review-page.component').then(
        (m) => m.ReviewPageComponent,
      ),
  },
  {
    path: '**',
    redirectTo: 'hub',
  },
];

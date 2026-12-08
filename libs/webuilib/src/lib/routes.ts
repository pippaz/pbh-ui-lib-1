import { Routes } from '@angular/router';

/** Merge these public authentication routes into the application's router configuration. */
export function getAuthRoutes(): Routes {
  return [
    { path: 'login', loadComponent: () => import('./components/index').then(m => m.PbhLoginPage) },
    { path: 'landing', loadComponent: () => import('./components/index').then(m => m.PbhLandingPage) },
    { path: 'error', loadComponent: () => import('./components/index').then(m => m.PbhErrorPage) },
    { path: 'account-link', loadComponent: () => import('./components/index').then(m => m.PbhAccountLinkPage) },
  ];
}

import { Routes } from '@angular/router';

/** Merge these public authentication routes into the application's router configuration. */
export function getAuthRoutes(authType: 'api' | 'msal' = 'msal'): Routes {
  return [
    { path: 'login', loadComponent: () => import('./components/index').then(m => m.PbhLoginPage) },
    { path: 'landing', loadComponent: () => import('./components/index').then(m => m.PbhLandingPage) },
    { path: 'error', loadComponent: () => import('./components/index').then(m => m.PbhErrorPage) },
    ...(authType === 'msal'
      ? [{ path: 'account-link', loadComponent: () => import('./components/index').then(m => m.PbhAccountLinkPage) }]
      : []),
  ];
}

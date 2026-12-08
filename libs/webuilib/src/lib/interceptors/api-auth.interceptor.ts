import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { switchMap } from 'rxjs';
import { AUTH_CONFIG, AuthService, apiUrl, matchesUrlBoundary } from '../auth';

/** Applies to both strategies; credentials never go to untrusted destinations. */
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const config = inject(AUTH_CONFIG);
  const target = request.url;
  const trusted = matchesUrlBoundary(target, config.apiBaseUrl);
  const graph = config.authType === 'msal' && config.msalConfig.graphApi
    ? matchesUrlBoundary(target, config.msalConfig.graphApi) : false;
  if (graph && config.authType === 'msal' && !config.msalConfig.graphScopes?.length) return next(request);
  if (!trusted && !graph) return next(request);
  if (config.authType === 'api') {
    const origin = typeof location === 'undefined' ? undefined : location.origin;
    const login = new URL(apiUrl(config, config.apiConfig.authUrl), origin);
    const url = new URL(target, origin);
    if (url.origin === login.origin && url.pathname === login.pathname) return next(request);
  }
  const auth = inject(AuthService);
  return auth.getAccessToken(graph ? 'graph' : 'api').pipe(switchMap(token => {
    if (!token) return next(request);
    const header = config.authType === 'api' ? config.apiConfig.headerName ?? 'Authorization' : 'Authorization';
    return next(request.clone({ setHeaders: { [header]: header.toLowerCase() === 'authorization' ? 'Bearer ' + token : token } }));
  }));
};

export const apiAuthInterceptor = authInterceptor;

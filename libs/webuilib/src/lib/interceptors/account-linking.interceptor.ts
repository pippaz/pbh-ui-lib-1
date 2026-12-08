import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { InjectionToken, inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { matchesUrlBoundary } from '../auth';

export interface AccountLinkingConfig {
  /** Exact trusted endpoint or endpoint subtree; no global 403 handling. */
  url: string;
  shouldHandle: (error: HttpErrorResponse) => boolean;
  onLinkRequired: (error: HttpErrorResponse) => void;
}
export const ACCOUNT_LINKING_CONFIG = new InjectionToken<AccountLinkingConfig>('PBH_ACCOUNT_LINKING_CONFIG');

export const accountLinkingInterceptor: HttpInterceptorFn = (request, next) => {
  const config = inject(ACCOUNT_LINKING_CONFIG, { optional: true });
  return next(request).pipe(catchError(error => {
    if (config && error instanceof HttpErrorResponse && matchesUrlBoundary(request.url, config.url)) {
      try { if (config.shouldHandle(error)) config.onLinkRequired(error); } catch { /* Preserve the original HTTP error. */ }
    }
    return throwError(() => error);
  }));
};

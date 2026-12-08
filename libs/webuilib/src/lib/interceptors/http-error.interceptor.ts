import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { InjectionToken, inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

export type HttpErrorHandler = (error: HttpErrorResponse) => void;
export const HTTP_ERROR_HANDLER = new InjectionToken<HttpErrorHandler>('PBH_HTTP_ERROR_HANDLER');

export const httpErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const handler = inject(HTTP_ERROR_HANDLER, { optional: true });
  return next(request).pipe(catchError(error => {
    if (handler && error instanceof HttpErrorResponse) {
      try { handler(error); } catch { /* Preserve the original HTTP error. */ }
    }
    return throwError(() => error);
  }));
};

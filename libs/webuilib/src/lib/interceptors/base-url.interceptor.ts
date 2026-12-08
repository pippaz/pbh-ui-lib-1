import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AUTH_CONFIG, apiUrl, isRelativeUrl } from '../auth';

export const baseUrlInterceptor: HttpInterceptorFn = (request, next) => {
  const config = inject(AUTH_CONFIG);
  return next(isRelativeUrl(request.url) ? request.clone({ url: apiUrl(config, request.url) }) : request);
};

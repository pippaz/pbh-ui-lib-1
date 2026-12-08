import { HttpErrorResponse, HttpParams } from '@angular/common/http';

export type QueryValue = string | number | boolean | Date | null | undefined;
export function buildHttpParams(query: Readonly<Record<string, QueryValue | readonly QueryValue[]>>): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item === null || item === undefined) continue;
      if (typeof item === 'number' && !Number.isFinite(item)) continue;
      if (item instanceof Date && !Number.isFinite(item.getTime())) continue;
      params = params.append(key, item instanceof Date ? item.toISOString() : String(item));
    }
  }
  return params;
}
export interface SafeHttpError { status: number; message: string }
/** Deliberately excludes server bodies, URLs, headers, and arbitrary error messages. */
export function parseHttpError(error: unknown): SafeHttpError {
  const status = error instanceof HttpErrorResponse && Number.isInteger(error.status) ? error.status : 0;
  const messages: Record<number, string> = {
    0: 'Unable to connect to the server.', 400: 'The request is invalid.',
    401: 'Authentication is required.', 403: 'You do not have permission.',
    404: 'The requested resource was not found.', 409: 'The request conflicts with existing data.',
    422: 'The submitted data is invalid.', 429: 'Too many requests. Please try again later.',
  };
  return { status, message: messages[status] ?? 'The request could not be completed.' };
}
export const toHttpParams = buildHttpParams;
export const getErrorMessage = (error: unknown): string => parseHttpError(error).message;

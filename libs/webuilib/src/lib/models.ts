import { InjectionToken, Provider } from '@angular/core';

export interface KeyValuePair<T = string> { key: T; value: string }
export interface Organization { id: string; name: string; parentId?: string }
export interface Region { id: string; name: string; parentId?: string }
export type Directorate = Organization;
export type Ward = Region;
export interface LibraryUser { id: string; username: string; displayName?: string; email?: string }
export interface Application { id: string; name: string; description?: string; url?: string; icon?: string }
export interface FilterCriterion { field: string; value: unknown; operator?: 'equals' | 'contains' | 'in' }
export interface Paging { page: number; pageSize: number; total: number }
export interface PagedResult<T> { items: T[]; total: number }
export type MessageSeverity = 'success' | 'error' | 'info' | 'warn';
export interface LibraryMessage { severity: MessageSeverity; summary: string; detail?: string }
export interface ConfirmationRequest { message: string; title?: string }
export interface LibraryDataConfig {
  usersEndpoint?: string;
  applicationsEndpoint?: string;
  lookupsEndpoint?: string;
}
/** Relative endpoints are resolved by the host's HTTP/base URL interceptor. */
export const LIBRARY_DATA_CONFIG = new InjectionToken<LibraryDataConfig>('LIBRARY_DATA_CONFIG');
export function provideLibraryDataConfig(config: LibraryDataConfig): Provider {
  return { provide: LIBRARY_DATA_CONFIG, useValue: Object.freeze({ ...config }) };
}

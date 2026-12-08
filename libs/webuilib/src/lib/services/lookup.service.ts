import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, defer, shareReplay, throwError } from 'rxjs';
import { KeyValuePair, LIBRARY_DATA_CONFIG } from '../models';
import { DEFAULT_DATA_ENDPOINTS } from '../constants';

@Injectable({ providedIn: 'root' })
export class LookupService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = inject(LIBRARY_DATA_CONFIG, { optional: true })?.lookupsEndpoint ?? DEFAULT_DATA_ENDPOINTS.lookups;
  private readonly cache = new Map<string, Observable<KeyValuePair[]>>();
  getLookup(name: string): Observable<KeyValuePair[]> {
    const cached = this.cache.get(name);
    if (cached) return cached;
    const request = defer(() => this.http.get<KeyValuePair[]>(
      `${this.endpoint.replace(/\/$/, '')}/${encodeURIComponent(name)}`,
    )).pipe(
      catchError(error => {
        if (this.cache.get(name) === request) this.cache.delete(name);
        return throwError(() => error);
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    );
    this.cache.set(name, request);
    return request;
  }
  clear(name?: string): void { if (name === undefined) this.cache.clear(); else this.cache.delete(name); }
}
export { LookupService as GlsService, LookupService as PbhGlsService, LookupService as PbhLookupService };

import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { Application, LIBRARY_DATA_CONFIG } from '../models';
import { DEFAULT_DATA_ENDPOINTS } from '../constants';

@Injectable({ providedIn: 'root' })
export class ApplicationsService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = inject(LIBRARY_DATA_CONFIG, { optional: true })?.applicationsEndpoint ?? DEFAULT_DATA_ENDPOINTS.applications;
  private readonly state = signal<readonly Application[]>([]);
  readonly applications = this.state.asReadonly();
  getApplications(): Observable<Application[]> {
    return this.http.get<Application[]>(this.endpoint).pipe(tap(items => this.setApplications(items)));
  }
  setApplications(items: readonly Application[]): void { this.state.set(items.map(item => ({ ...item }))); }
  register(application: Application): void {
    this.setApplications([...this.applications().filter(item => item.id !== application.id), application]);
  }
  unregister(id: string): void { this.state.update(items => items.filter(item => item.id !== id)); }
}
export { ApplicationsService as PbhApplicationsService };

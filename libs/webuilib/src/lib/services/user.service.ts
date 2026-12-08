import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, throwError } from 'rxjs';
import { LIBRARY_DATA_CONFIG, LibraryUser } from '../models';
import { DEFAULT_DATA_ENDPOINTS } from '../constants';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient, { optional: true });
  private readonly endpoint = inject(LIBRARY_DATA_CONFIG, { optional: true })?.usersEndpoint ?? DEFAULT_DATA_ENDPOINTS.users;
  private readonly state = signal<readonly LibraryUser[]>([]);
  readonly users = this.state.asReadonly();

  getUsers(): Observable<LibraryUser[]> {
    if (!this.http) return throwError(() => new Error('Provide HttpClient to load users.'));
    return this.http.get<LibraryUser[]>(this.endpoint).pipe(tap(users => this.setUsers(users)));
  }
  getUser(id: string): Observable<LibraryUser> {
    if (!this.http) return throwError(() => new Error('Provide HttpClient to load users.'));
    return this.http.get<LibraryUser>(`${this.endpoint.replace(/\/$/, '')}/${encodeURIComponent(id)}`);
  }
  setUsers(users: readonly LibraryUser[]): void { this.state.set(users.map(user => ({ ...user }))); }
  displayName(id: string): string {
    const user = this.users().find(item => item.id === id || item.username === id);
    return user?.displayName ?? user?.username ?? id;
  }
}
export { UserService as PbhUserService };

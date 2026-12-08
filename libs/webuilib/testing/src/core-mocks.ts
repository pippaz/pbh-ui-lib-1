import { signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { Application, KeyValuePair, LibraryUser } from '@pbh/web-ui-lib';
import type { ApplicationsService, LookupService, UserService } from '@pbh/web-ui-lib';

export class MockUserService implements Pick<UserService, keyof UserService> {
  readonly users = signal<readonly LibraryUser[]>([]);
  setUsers(users: readonly LibraryUser[]): void { this.users.set(users.map(user => ({ ...user }))); }
  getUsers(): Observable<LibraryUser[]> { return of(this.users().map(user => ({ ...user }))); }
  getUser(id: string): Observable<LibraryUser> {
    const user = this.users().find(user => user.id === id);
    return user ? of({ ...user }) : throwError(() => new Error('User not found.'));
  }
  displayName(id: string): string {
    const user = this.users().find(item => item.id === id || item.username === id);
    return user?.displayName ?? user?.username ?? id;
  }
}
export class MockApplicationsService implements Pick<ApplicationsService, keyof ApplicationsService> {
  readonly applications = signal<readonly Application[]>([]);
  setApplications(items: readonly Application[]): void { this.applications.set(items.map(item => ({ ...item }))); }
  getApplications(): Observable<Application[]> { return of(this.applications().map(item => ({ ...item }))); }
  register(application: Application): void {
    this.setApplications([...this.applications().filter(item => item.id !== application.id), application]);
  }
  unregister(id: string): void { this.applications.update(items => items.filter(item => item.id !== id)); }
}
export class MockGlsService implements Pick<LookupService, keyof LookupService> {
  private readonly lookups = new Map<string, KeyValuePair[]>();
  setLookup(name: string, items: readonly KeyValuePair[]): void { this.lookups.set(name, items.map(item => ({ ...item }))); }
  getLookup(name: string): Observable<KeyValuePair[]> { return of((this.lookups.get(name) ?? []).map(item => ({ ...item }))); }
  clear(name?: string): void { if (name === undefined) this.lookups.clear(); else this.lookups.delete(name); }
}
export {
  MockUserService as MockPbhUserService,
  MockApplicationsService as MockPbhApplicationsService,
  MockGlsService as MockLookupService,
  MockGlsService as MockPbhGlsService,
  MockGlsService as MockPbhLookupService,
};

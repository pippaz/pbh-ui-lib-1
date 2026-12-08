import { Injectable, computed, signal } from '@angular/core';

export interface AuthUser {
  id: string;
  username: string;
  displayName?: string;
  email?: string;
  roles: string[];
  permissions: string[];
}

export function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false;
  const user = value as AuthUser;
  return typeof user.id === 'string' && typeof user.username === 'string' &&
    (user.displayName === undefined || typeof user.displayName === 'string') &&
    (user.email === undefined || typeof user.email === 'string') &&
    Array.isArray(user.roles) && user.roles.every(role => typeof role === 'string') &&
    Array.isArray(user.permissions) && user.permissions.every(permission => typeof permission === 'string');
}

@Injectable({ providedIn: 'root' })
export class AuthContext {
  private readonly currentUser = signal<AuthUser | null>(null);
  readonly user = this.currentUser.asReadonly();
  readonly roles = computed(() => this.user()?.roles ?? []);
  readonly permissions = computed(() => this.user()?.permissions ?? []);
  readonly isAuthenticated = computed(() => this.user() !== null);

  setUser(user: AuthUser | null): void {
    this.currentUser.set(user ? { ...user, roles: [...user.roles], permissions: [...user.permissions] } : null);
  }

  clear(): void { this.currentUser.set(null); }
  hasRole(role: string): boolean { return this.roles().includes(role); }
  hasPermission(permission: string): boolean { return this.permissions().includes(permission); }
}

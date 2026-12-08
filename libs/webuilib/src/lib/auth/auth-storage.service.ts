import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import * as CryptoJS from 'crypto-js';
import { AUTH_CONFIG } from './auth.config';
import { AuthUser, isAuthUser } from './auth.context';

export interface ApiAuthSession {
  token: string;
  user: AuthUser;
  /** Unix epoch milliseconds. When absent, the server controls expiration. */
  expiresAt?: number;
}

export function isValidSession(value: unknown): value is ApiAuthSession {
  if (!value || typeof value !== 'object') return false;
  const session = value as ApiAuthSession;
  return typeof session.token === 'string' && !!session.token.trim() &&
    !/[\r\n]/.test(session.token) && isAuthUser(session.user) &&
    (session.expiresAt === undefined || (Number.isFinite(session.expiresAt) && session.expiresAt > Date.now()));
}

@Injectable({ providedIn: 'root' })
export class AuthStorageService {
  private readonly config = inject(AUTH_CONFIG);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly key = this.config.encryption?.storageKey ?? `pbh-auth:${this.config.apiBaseUrl}`;
  private memory: ApiAuthSession | null = null;

  read(): ApiAuthSession | null {
    try {
      let session: unknown = this.memory;
      if (this.persistent) {
        const raw = localStorage.getItem(this.key);
        session = raw ? JSON.parse(this.config.encryption
          ? CryptoJS.AES.decrypt(raw, this.config.encryption.key).toString(CryptoJS.enc.Utf8)
          : raw) : this.memory;
      }
      if (!isValidSession(session)) { this.clear(); return null; }
      return session;
    } catch { this.clear(); return null; }
  }

  write(session: ApiAuthSession): void {
    if (!isValidSession(session)) { this.clear(); throw new Error('Invalid authentication session.'); }
    this.memory = session;
    if (this.persistent) {
      try {
        const raw = JSON.stringify(session);
        localStorage.setItem(this.key, this.config.encryption
          ? CryptoJS.AES.encrypt(raw, this.config.encryption.key).toString() : raw);
      } catch { /* Storage can be unavailable; retain the in-memory session. */ }
    }
  }

  clear(): void {
    this.memory = null;
    if (this.persistent) {
      try { localStorage.removeItem(this.key); } catch { /* Storage access may be denied. */ }
    }
  }

  private get persistent(): boolean { return this.browser && this.config.persistence === 'localStorage'; }
}

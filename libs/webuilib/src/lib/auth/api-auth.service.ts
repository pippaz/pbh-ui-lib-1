import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { DestroyRef, Injectable, PLATFORM_ID, inject } from '@angular/core';
import { Observable, catchError, map, of, throwError } from 'rxjs';
import { AUTH_CONFIG } from './auth.config';
import { AuthContext, AuthUser } from './auth.context';
import { AuthCredentials, AuthService } from './auth.service';
import { ApiAuthSession, AuthStorageService, isValidSession } from './auth-storage.service';
import { apiUrl } from './auth-url';

@Injectable({ providedIn: 'root' })
export class ApiAuthService extends AuthService {
  private readonly config = inject(AUTH_CONFIG);
  private readonly http = inject(HttpClient);
  private readonly context = inject(AuthContext);
  private readonly storage = inject(AuthStorageService);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private expiryTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => this.cancelExpiry());
  }

  override initialize(): Observable<void> {
    this.restore();
    return of(undefined);
  }

  override login(credentials?: AuthCredentials): Observable<AuthUser | null> {
    if (this.config.authType !== 'api' || !credentials) return throwError(() => new Error('API credentials are required.'));
    return this.http.post<ApiAuthSession>(apiUrl(this.config, this.config.apiConfig.authUrl), credentials).pipe(
      map(session => {
        if (!isValidSession(session)) throw new Error('Invalid authentication response.');
        this.storage.write(session);
        this.context.setUser(session.user);
        this.scheduleExpiry(session);
        return session.user;
      }),
      catchError(error => { this.clear(); return throwError(() => error); }),
    );
  }

  override logout(): Observable<void> { this.clear(); return of(undefined); }
  override getAccessToken(): Observable<string | null> { return of(this.restore()?.token ?? null); }
  override isAuthenticated(): boolean { return this.restore() !== null; }

  private restore(): ApiAuthSession | null {
    const session = this.storage.read();
    this.context.setUser(session?.user ?? null);
    this.scheduleExpiry(session);
    return session;
  }
  private clear(): void { this.cancelExpiry(); this.storage.clear(); this.context.clear(); }
  private cancelExpiry(): void {
    if (this.expiryTimer !== undefined) clearTimeout(this.expiryTimer);
    this.expiryTimer = undefined;
  }
  private scheduleExpiry(session: ApiAuthSession | null): void {
    this.cancelExpiry();
    if (this.browser && session?.expiresAt !== undefined) {
      this.expiryTimer = setTimeout(() => this.restore(), Math.min(session.expiresAt - Date.now(), 2147483647));
    }
  }
}

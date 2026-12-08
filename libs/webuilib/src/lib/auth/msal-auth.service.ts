import { isPlatformBrowser } from '@angular/common';
import { Injectable, InjectionToken, PLATFORM_ID, inject } from '@angular/core';
import { AccountInfo, IPublicClientApplication, InteractionRequiredAuthError } from '@azure/msal-browser';
import { Observable, from, of } from 'rxjs';
import { AUTH_CONFIG } from './auth.config';
import { AuthContext, AuthUser } from './auth.context';
import { AuthService } from './auth.service';

export const MSAL_INSTANCE = new InjectionToken<IPublicClientApplication>('PBH_MSAL_INSTANCE');

@Injectable({ providedIn: 'root' })
export class MsalAuthService extends AuthService {
  private readonly config = inject(AUTH_CONFIG);
  private readonly instance = inject(MSAL_INSTANCE);
  private readonly context = inject(AuthContext);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private initialization?: Promise<void>;

  override initialize(): Observable<void> { return from(this.ready()); }
  override login(): Observable<AuthUser | null> {
    if (!this.browser) return of(null);
    return from(this.ready().then(async () => {
      await this.instance.loginRedirect({ scopes: this.scopes });
      return null;
    }));
  }
  override logout(): Observable<void> {
    this.context.clear();
    if (!this.browser) return of(undefined);
    return from(this.ready().then(() => {
      this.context.clear();
      return this.instance.logoutRedirect();
    }));
  }
  override getAccessToken(resource: 'api' | 'graph' = 'api'): Observable<string | null> {
    return from(this.ready().then(async () => {
      if (!this.browser) return null;
      const account = this.instance.getActiveAccount();
      if (!account) return null;
      const scopes = resource === 'graph' && this.config.authType === 'msal'
        ? this.config.msalConfig.graphScopes : this.scopes;
      if (!scopes?.length) return null;
      try {
        const result = await this.instance.acquireTokenSilent({ scopes, account });
        this.setAccount(result.account);
        return result.accessToken;
      } catch (error) {
        if (error instanceof InteractionRequiredAuthError) return null;
        throw error;
      }
    }));
  }
  override isAuthenticated(): boolean { return this.context.isAuthenticated(); }

  private ready(): Promise<void> {
    if (!this.initialization) {
      this.initialization = this.browser ? this.instance.initialize().then(async () => {
        const result = await this.instance.handleRedirectPromise();
        const account = result?.account ?? this.instance.getActiveAccount() ?? this.instance.getAllAccounts()[0] ?? null;
        this.instance.setActiveAccount(account);
        this.setAccount(account);
      }) : Promise.resolve();
    }
    return this.initialization;
  }
  private get scopes(): string[] { return this.config.authType === 'msal' ? this.config.msalConfig.scopes : []; }
  private setAccount(account: AccountInfo | null): void {
    if (!account) { this.context.clear(); return; }
    const claims = account.idTokenClaims as Record<string, unknown> | undefined;
    const strings = (value: unknown): string[] => Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
    this.context.setUser({
      id: account.localAccountId, username: account.username, displayName: account.name,
      email: account.username, roles: strings(claims?.['roles']), permissions: strings(claims?.['permissions']),
    });
  }
}

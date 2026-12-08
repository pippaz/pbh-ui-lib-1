import { of } from 'rxjs';
import { AuthCredentials, AuthService, AuthUser } from '@pbh/web-ui-lib';

export class MockAuthService extends AuthService {
  user: AuthUser | null = null;
  token: string | null = null;
  override initialize() { return of(undefined); }
  override login(credentials?: AuthCredentials) { void credentials; return of(this.user); }
  override logout() { this.user = null; this.token = null; return of(undefined); }
  override getAccessToken() { return of(this.token); }
  override isAuthenticated() { return this.user !== null; }
}
export class MockApiAuthService extends MockAuthService {}
export class MockMsalAuthService extends MockAuthService {}

/** A structural MSAL Angular/browser test double, configured with caller-supplied results. */
export class MockMsalService {
  account: import('@azure/msal-browser').AccountInfo | null = null;
  result: import('@azure/msal-browser').AuthenticationResult | null = null;
  readonly instance = this;
  initialize() { return Promise.resolve(); }
  handleRedirectPromise() { return Promise.resolve(this.result); }
  getActiveAccount() { return this.account; }
  getAllAccounts() { return this.account ? [this.account] : []; }
  setActiveAccount(account: import('@azure/msal-browser').AccountInfo | null) { this.account = account; }
  loginRedirect() { return Promise.resolve(); }
  logoutRedirect() { this.account = null; return Promise.resolve(); }
  acquireTokenSilent() {
    return this.result ? Promise.resolve(this.result) : Promise.reject(new Error('Configure a mock authentication result.'));
  }
}

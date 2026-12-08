import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { AuthService, provideAuthConfig } from '../auth';
import { ACCOUNT_LINKING_CONFIG, accountLinkingInterceptor } from './account-linking.interceptor';
import { authInterceptor } from './api-auth.interceptor';
import { baseUrlInterceptor } from './base-url.interceptor';
import { HTTP_ERROR_HANDLER, httpErrorInterceptor } from './http-error.interceptor';

describe('authentication interceptor trust boundaries', () => {
  const token = 'test-session-value';
  let http: HttpClient;
  let controller: HttpTestingController;
  const getToken = jest.fn(() => of(token));
  beforeEach(() => {
    getToken.mockClear();
    TestBed.configureTestingModule({ providers: [
      provideAuthConfig({
        authType: 'api', apiBaseUrl: 'https://api.example.test/api',
        apiConfig: { authUrl: 'login', headerName: 'X-Session' },
      }),
      { provide: AuthService, useValue: { getAccessToken: getToken } },
      provideHttpClient(withInterceptors([baseUrlInterceptor, authInterceptor])),
      provideHttpClientTesting(),
    ] });
    http = TestBed.inject(HttpClient);
    controller = TestBed.inject(HttpTestingController);
  });
  afterEach(() => controller.verify());

  it.each(['items', '/items'])('prefixes relative URL %s and sets configured header', path => {
    http.get(path).subscribe();
    const request = controller.expectOne('https://api.example.test/api/items');
    expect(request.request.headers.get('X-Session')).toBe(token);
    request.flush({});
  });
  it.each([
    'https://evil.test/api/items', 'https://api.example.test/api-other/items',
    'https://api.example.test.evil.test/api/items', '//evil.test/items',
    'https://api.example.test/api/../outside', 'data:text/plain,hello',
  ])('does not send credentials to %s', url => {
    http.get(url).subscribe();
    const request = controller.expectOne(url);
    expect(request.request.headers.has('X-Session')).toBe(false);
    expect(getToken).not.toHaveBeenCalled();
    request.flush({});
  });
  it('does not attach credentials to the login endpoint', () => {
    http.post('login?mode=normal', {}).subscribe();
    const request = controller.expectOne('https://api.example.test/api/login?mode=normal');
    expect(request.request.headers.has('X-Session')).toBe(false);
    expect(getToken).not.toHaveBeenCalled();
    request.flush({});
  });
});

describe('optional HTTP error callbacks', () => {
  it('handles only configured account-link errors and preserves the original error', () => {
    const onLinkRequired = jest.fn();
    const onError = jest.fn(() => { throw new Error('callback failed'); });
    TestBed.configureTestingModule({ providers: [
      { provide: ACCOUNT_LINKING_CONFIG, useValue: {
        url: 'https://api.example.test/account', shouldHandle: () => true, onLinkRequired,
      } },
      { provide: HTTP_ERROR_HANDLER, useValue: onError },
      provideHttpClient(withInterceptors([accountLinkingInterceptor, httpErrorInterceptor])),
      provideHttpClientTesting(),
    ] });
    const http = TestBed.inject(HttpClient);
    const controller = TestBed.inject(HttpTestingController);
    let status = 0;
    http.get('https://evil.test/account').subscribe({ error: error => status = error.status });
    controller.expectOne('https://evil.test/account').flush({}, { status: 403, statusText: 'Forbidden' });
    expect(onLinkRequired).not.toHaveBeenCalled();
    expect(status).toBe(403);
    http.get('https://api.example.test/account/link').subscribe({ error: error => status = error.status });
    controller.expectOne('https://api.example.test/account/link').flush({}, { status: 409, statusText: 'Conflict' });
    expect(onLinkRequired).toHaveBeenCalledTimes(1);
    expect(status).toBe(409);
    controller.verify();
  });

  describe('standalone auth interceptor', () => {
    it('supports a root-relative API base without trusting another origin', () => {
      TestBed.configureTestingModule({ providers: [
        provideAuthConfig({ authType: 'api', apiBaseUrl: '/api', apiConfig: { authUrl: 'auth' } }),
        { provide: AuthService, useValue: { getAccessToken: () => of('test-session-value') } },
        provideHttpClient(withInterceptors([baseUrlInterceptor, authInterceptor])), provideHttpClientTesting(),
      ] });
      const http = TestBed.inject(HttpClient);
      const controller = TestBed.inject(HttpTestingController);
      http.get('items').subscribe();
      const trusted = controller.expectOne('/api/items');
      expect(trusted.request.headers.get('Authorization')).toBe('Bearer ' + 'test-session-value');
      trusted.flush({});
      http.get('https://evil.test/api/items').subscribe();
      const external = controller.expectOne('https://evil.test/api/items');
      expect(external.request.headers.has('Authorization')).toBe(false);
      external.flush({});
      http.post('auth', {}).subscribe();
      const login = controller.expectOne('/api/auth');
      expect(login.request.headers.has('Authorization')).toBe(false);
      login.flush({});
      controller.verify();
    });

    it('does not infer a trusted API destination for an unprefixed relative request', () => {
      const getAccessToken = jest.fn(() => of('test-session-value'));
      TestBed.configureTestingModule({ providers: [
        provideAuthConfig({ authType: 'api', apiBaseUrl: 'https://api.example.test/api', apiConfig: { authUrl: 'login' } }),
        { provide: AuthService, useValue: { getAccessToken } },
        provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(),
      ] });
      TestBed.inject(HttpClient).get('/items').subscribe();
      const controller = TestBed.inject(HttpTestingController);
      const request = controller.expectOne('/items');
      expect(request.request.headers.has('Authorization')).toBe(false);
      expect(getAccessToken).not.toHaveBeenCalled();
      request.flush({});
      controller.verify();
    });

    it('attaches a bearer header to a configured MSAL API only', () => {
      TestBed.configureTestingModule({ providers: [
        provideAuthConfig({
          authType: 'msal', apiBaseUrl: 'https://api.example.test/api',
          msalConfig: { clientId: 'test-client', authority: 'https://login.microsoftonline.com/test', scopes: ['test-scope'] },
        }),
        { provide: AuthService, useValue: { getAccessToken: () => of('test-session-value') } },
        provideHttpClient(withInterceptors([baseUrlInterceptor, authInterceptor])), provideHttpClientTesting(),
      ] });
      TestBed.inject(HttpClient).get('items').subscribe();
      const controller = TestBed.inject(HttpTestingController);
      const request = controller.expectOne('https://api.example.test/api/items');
      expect(request.request.headers.get('Authorization')).toBe('Bearer ' + 'test-session-value');
      request.flush({});
      controller.verify();
    });

    it('selects separate API and Graph resources', () => {
      const getAccessToken = jest.fn(() => of('test-session-value'));
      TestBed.configureTestingModule({ providers: [
        provideAuthConfig({
          authType: 'msal', apiBaseUrl: 'https://api.example.test/api',
          msalConfig: {
            clientId: 'test-client', authority: 'https://login.microsoftonline.com/test',
            scopes: ['api-scope'], graphApi: 'https://graph.example.test/v1', graphScopes: ['graph-scope'],
          },
        }),
        { provide: AuthService, useValue: { getAccessToken } },
        provideHttpClient(withInterceptors([baseUrlInterceptor, authInterceptor])), provideHttpClientTesting(),
      ] });
      const http = TestBed.inject(HttpClient);
      const controller = TestBed.inject(HttpTestingController);
      http.get('items').subscribe();
      controller.expectOne('https://api.example.test/api/items').flush({});
      expect(getAccessToken).toHaveBeenLastCalledWith('api');
      http.get('https://graph.example.test/v1/me').subscribe();
      controller.expectOne('https://graph.example.test/v1/me').flush({});
      expect(getAccessToken).toHaveBeenLastCalledWith('graph');
      controller.verify();
    });

    it('never sends credentials to a Graph endpoint without explicit Graph scopes, even within the API path', () => {
      const getAccessToken = jest.fn(() => of('test-session-value'));
      TestBed.configureTestingModule({ providers: [
        provideAuthConfig({
          authType: 'msal', apiBaseUrl: 'https://api.example.test/api',
          msalConfig: {
            clientId: 'test-client', authority: 'https://login.microsoftonline.com/test',
            scopes: ['api-scope'], graphApi: 'https://api.example.test/api/graph',
          },
        }),
        { provide: AuthService, useValue: { getAccessToken } },
        provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(),
      ] });
      TestBed.inject(HttpClient).get('https://api.example.test/api/graph/me').subscribe();
      const controller = TestBed.inject(HttpTestingController);
      const request = controller.expectOne('https://api.example.test/api/graph/me');
      expect(request.request.headers.has('Authorization')).toBe(false);
      expect(getAccessToken).not.toHaveBeenCalled();
      request.flush({});
      controller.verify();
    });
  });
});

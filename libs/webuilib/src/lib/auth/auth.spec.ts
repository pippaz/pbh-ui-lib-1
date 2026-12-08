import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { firstValueFrom, of } from 'rxjs';
import { ApiAuthConfig, provideAuthConfig } from './auth.config';
import { ApiAuthService } from './api-auth.service';
import { AuthContext, AuthUser } from './auth.context';
import { AuthGuard } from './auth.guard';
import { AuthService } from './auth.service';
import { AuthStorageService } from './auth-storage.service';
import { safeRedirectPath } from './auth-url';

const config: ApiAuthConfig = { authType: 'api', apiBaseUrl: 'https://api.example.test/api', apiConfig: { authUrl: 'login' } };
const user: AuthUser = { id: 'test-id', username: 'tester', roles: ['reader'], permissions: ['read'] };

describe('API authentication state', () => {
  beforeEach(() => TestBed.configureTestingModule({
    providers: [provideAuthConfig(config), provideHttpClient(), provideHttpClientTesting()],
  }));
  afterEach(() => TestBed.inject(HttpTestingController).verify());

  it('logs in, restores memory state and clears it on logout', async () => {
    const auth = TestBed.inject(ApiAuthService);
    const result = firstValueFrom(auth.login({ username: 'tester', password: 'test-input' }));
    TestBed.inject(HttpTestingController).expectOne('https://api.example.test/api/login')
      .flush({ token: 'test-session-value', user });
    expect(await result).toEqual(user);
    expect(auth.isAuthenticated()).toBe(true);
    expect(TestBed.inject(AuthContext).roles()).toEqual(['reader']);
    await firstValueFrom(auth.logout());
    expect(await firstValueFrom(auth.getAccessToken())).toBeNull();
    expect(TestBed.inject(AuthContext).user()).toBeNull();
  });

  it('clears malformed responses and expired sessions', async () => {
    const auth = TestBed.inject(ApiAuthService);
    const result = firstValueFrom(auth.login({ username: 'tester', password: 'test-input' }));
    TestBed.inject(HttpTestingController).expectOne('https://api.example.test/api/login').flush({ token: 'invalid' });
    await expect(result).rejects.toThrow('Invalid authentication response');
    const storage = TestBed.inject(AuthStorageService);
    const now = jest.spyOn(Date, 'now').mockReturnValue(100);
    storage.write({ token: 'test-session-value', user, expiresAt: 200 });
    now.mockReturnValue(201);
    expect(auth.isAuthenticated()).toBe(false);
    expect(TestBed.inject(AuthContext).user()).toBeNull();
    now.mockRestore();
  });

  it('never uses localStorage by default', () => {
    const get = jest.spyOn(Storage.prototype, 'getItem');
    TestBed.inject(AuthStorageService).read();
    expect(get).not.toHaveBeenCalled();
    get.mockRestore();
  });

  it('clears reactive state when a session expires', async () => {
    jest.useFakeTimers();
    try {
      const auth = TestBed.inject(ApiAuthService);
      TestBed.inject(AuthStorageService).write({ token: 'test-session-value', user, expiresAt: Date.now() + 1000 });
      await firstValueFrom(auth.initialize());
      expect(TestBed.inject(AuthContext).isAuthenticated()).toBe(true);
      jest.advanceTimersByTime(1001);
      expect(TestBed.inject(AuthContext).user()).toBeNull();
    } finally { jest.useRealTimers(); }
  });
});

describe('opt-in persistence', () => {
  afterEach(() => localStorage.clear());
  it('clears corrupt encrypted data', () => {
    const persistent = { ...config, persistence: 'localStorage' as const, encryption: { key: 'test-obfuscation-key' } };
    TestBed.configureTestingModule({ providers: [provideAuthConfig(persistent)] });
    const key = `pbh-auth:${config.apiBaseUrl}`;
    localStorage.setItem(key, 'corrupt');
    expect(TestBed.inject(AuthStorageService).read()).toBeNull();
    expect(localStorage.getItem(key)).toBeNull();
  });
  it('uses an optional configured storage namespace', () => {
    TestBed.configureTestingModule({ providers: [provideAuthConfig({
      ...config, persistence: 'localStorage', encryption: { key: 'test-obfuscation-key', storageKey: 'test-auth-state' },
    })] });
    TestBed.inject(AuthStorageService).write({ token: 'test-session-value', user });
    expect(localStorage.getItem('test-auth-state')).toBeTruthy();
    expect(TestBed.inject(AuthStorageService).read()?.user).toEqual(user);
  });
  it('is safe on the server with persistence enabled', () => {
    TestBed.configureTestingModule({
      providers: [provideAuthConfig({ ...config, persistence: 'localStorage' }), { provide: PLATFORM_ID, useValue: 'server' }],
    });
    const get = jest.spyOn(Storage.prototype, 'getItem');
    const storage = TestBed.inject(AuthStorageService);
    storage.write({ token: 'test-session-value', user });
    expect(storage.read()?.user).toEqual(user);
    expect(get).not.toHaveBeenCalled();
    get.mockRestore();
  });
});

describe('AuthGuard', () => {
  it('returns a login UrlTree with a safe pathname instead of navigating', async () => {
    TestBed.configureTestingModule({ providers: [
      provideRouter([]),
      { provide: AuthService, useValue: { initialize: () => of(undefined), isAuthenticated: () => false } },
    ] });
    const result = await firstValueFrom(TestBed.inject(AuthGuard).canActivate(
      {} as ActivatedRouteSnapshot, { url: '/private?secret=value' } as RouterStateSnapshot,
    ));
    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/login?redirect=%2Fprivate');
  });
  it('allows authenticated users', async () => {
    TestBed.configureTestingModule({ providers: [
      provideRouter([]), { provide: AuthService, useValue: { initialize: () => of(undefined), isAuthenticated: () => true } },
    ] });
    expect(await firstValueFrom(TestBed.inject(AuthGuard).canActivate(
      {} as ActivatedRouteSnapshot, { url: '/private' } as RouterStateSnapshot,
    ))).toBe(true);
  });
  it.each(['https://evil.test', '//evil.test', '/\\evil.test', 'javascript:alert(1)'])('rejects unsafe redirect %s', value => {
    expect(safeRedirectPath(value)).toBe('/');
  });
});

describe('configuration validation', () => {
  it('rejects an external login URL and credential-bearing API URL', () => {
    expect(() => provideAuthConfig({ ...config, apiConfig: { authUrl: 'https://evil.test/login' } })).toThrow();
    expect(() => provideAuthConfig({ ...config, apiBaseUrl: 'https://' + 'user:pass@api.example.test' })).toThrow();
  });
});

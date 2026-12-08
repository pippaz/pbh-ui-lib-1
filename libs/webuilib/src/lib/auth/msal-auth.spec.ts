import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AccountInfo, InteractionRequiredAuthError } from '@azure/msal-browser';
import { firstValueFrom } from 'rxjs';
import { provideAuthConfig } from './auth.config';
import { AuthContext } from './auth.context';
import { MSAL_INSTANCE, MsalAuthService } from './msal-auth.service';

describe('MSAL authentication lifecycle', () => {
  const account: AccountInfo = {
    homeAccountId: 'test-home', localAccountId: 'test-local', environment: 'test',
    tenantId: 'test-tenant', username: 'test-user', name: 'Test User',
    idTokenClaims: { roles: ['reader'], permissions: ['read'] },
  };
  let instance: {
    initialize: jest.Mock; handleRedirectPromise: jest.Mock; getActiveAccount: jest.Mock;
    getAllAccounts: jest.Mock; setActiveAccount: jest.Mock; loginRedirect: jest.Mock;
    logoutRedirect: jest.Mock; acquireTokenSilent: jest.Mock;
  };
  beforeEach(() => {
    instance = {
      initialize: jest.fn().mockResolvedValue(undefined),
      handleRedirectPromise: jest.fn().mockResolvedValue({ account }),
      getActiveAccount: jest.fn().mockReturnValue(account),
      getAllAccounts: jest.fn().mockReturnValue([account]),
      setActiveAccount: jest.fn(), loginRedirect: jest.fn().mockResolvedValue(undefined),
      logoutRedirect: jest.fn().mockResolvedValue(undefined),
      acquireTokenSilent: jest.fn().mockResolvedValue({ account, accessToken: 'test-session-value' }),
    };
    TestBed.configureTestingModule({ providers: [
      provideAuthConfig({
        authType: 'msal', apiBaseUrl: '/api',
        msalConfig: {
          clientId: 'test-client', authority: 'https://login.microsoftonline.com/test',
          scopes: ['test-scope'], graphScopes: ['test-graph-scope'],
        },
      }),
      { provide: MSAL_INSTANCE, useValue: instance },
    ] });
  });

  it('initializes once and processes redirects without bootstrapping a login', async () => {
    const service = TestBed.inject(MsalAuthService);
    await firstValueFrom(service.initialize());
    await firstValueFrom(service.initialize());
    expect(instance.initialize).toHaveBeenCalledTimes(1);
    expect(instance.handleRedirectPromise).toHaveBeenCalledTimes(1);
    expect(instance.loginRedirect).not.toHaveBeenCalled();
    expect(service.isAuthenticated()).toBe(true);
    expect(TestBed.inject(AuthContext).roles()).toEqual(['reader']);
    expect(await firstValueFrom(service.getAccessToken())).toBe('test-session-value');
    expect(instance.acquireTokenSilent).toHaveBeenCalledWith({ account, scopes: ['test-scope'] });
    await firstValueFrom(service.getAccessToken('graph'));
    expect(instance.acquireTokenSilent).toHaveBeenLastCalledWith({ account, scopes: ['test-graph-scope'] });
  });

  it('logs in only explicitly and clears context on logout', async () => {
    const service = TestBed.inject(MsalAuthService);
    await firstValueFrom(service.login());
    expect(instance.loginRedirect).toHaveBeenCalledWith({ scopes: ['test-scope'] });
    await firstValueFrom(service.logout());
    expect(instance.logoutRedirect).toHaveBeenCalledTimes(1);
    expect(TestBed.inject(AuthContext).user()).toBeNull();
  });

  it('does not silently initiate an interactive redirect for token failures', async () => {
    instance.acquireTokenSilent.mockRejectedValue(new InteractionRequiredAuthError('interaction_required'));
    expect(await firstValueFrom(TestBed.inject(MsalAuthService).getAccessToken())).toBeNull();
    expect(instance.loginRedirect).not.toHaveBeenCalled();
  });

  it('does not invoke browser MSAL methods during server rendering', async () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const service = TestBed.inject(MsalAuthService);
    await firstValueFrom(service.initialize());
    expect(await firstValueFrom(service.login())).toBeNull();
    expect(await firstValueFrom(service.getAccessToken())).toBeNull();
    await firstValueFrom(service.logout());
    expect(instance.initialize).not.toHaveBeenCalled();
    expect(instance.getActiveAccount).not.toHaveBeenCalled();
  });
});

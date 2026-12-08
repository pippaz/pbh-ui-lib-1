import { TestBed } from '@angular/core/testing';
import { IPublicClientApplication } from '@azure/msal-browser';
import { providePbhWebUiLib } from '../providers/webui.provider';
import { MsalAuthConfig, provideAuthConfig } from './auth.config';
import { MSAL_INSTANCE } from './msal-auth.service';

jest.mock('../theme.preset', () => ({ PbhThemePreset: {} }));
jest.mock('../providers/formly.provider', () => ({ providePbhFormly: () => [] }));
jest.mock('@azure/msal-browser', () => ({
  ...jest.requireActual('@azure/msal-browser'),
  PublicClientApplication: class {
    constructor(private readonly config: unknown) {}
    getConfiguration() { return this.config; }
    initialize() { return Promise.resolve(); }
    handleRedirectPromise() { return Promise.resolve(null); }
    getActiveAccount() { return null; }
    getAllAccounts() { return []; }
    setActiveAccount() { /* No account in this test. */ }
  },
}));

describe('MSAL provider cache configuration', () => {
  const config: MsalAuthConfig = {
    authType: 'msal', apiBaseUrl: '/api',
    msalConfig: { clientId: 'test-client', authority: 'https://login.microsoftonline.com/test', scopes: ['test-scope'] },
  };
  it.each([
    [undefined, 'sessionStorage'],
    ['memoryStorage', 'memoryStorage'],
    ['localStorage', 'localStorage'],
  ] as const)('uses cache %s as %s', (configured, expected) => {
    TestBed.configureTestingModule({ providers: [providePbhWebUiLib({
      ...config, msalConfig: { ...config.msalConfig, cacheLocation: configured },
    })] });
    const instance: IPublicClientApplication = TestBed.inject(MSAL_INSTANCE);
    expect(instance.getConfiguration().cache.cacheLocation).toBe(expected);
  });
  it('rejects invalid cache locations before bootstrapping', () => {
    expect(() => provideAuthConfig({
      ...config, msalConfig: { ...config.msalConfig, cacheLocation: 'invalid' as 'sessionStorage' },
    })).toThrow('Invalid MSAL cacheLocation');
  });
});

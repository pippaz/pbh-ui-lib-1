import { InjectionToken, Provider } from '@angular/core';

export interface AuthEncryptionConfig {
  /** Obfuscates persisted data only: a browser-delivered key is not a secret. */
  key: string;
  /** Optional namespace for persisted state, useful when multiple apps share an origin. */
  storageKey?: string;
}

interface BaseAuthConfig {
  apiBaseUrl: string;
  supportEmail?: string;
  supportPhone?: string;
  persistence?: 'memory' | 'localStorage';
  encryption?: AuthEncryptionConfig;
}

export interface ApiAuthConfig extends BaseAuthConfig {
  authType: 'api';
  apiConfig: { authUrl: string; headerName?: string };
}

export interface MsalAuthConfig extends BaseAuthConfig {
  authType: 'msal';
  msalConfig: {
    clientId: string;
    authority: string;
    scopes: string[];
    graphApi?: string;
    /** Explicit Graph scopes; without these the Graph endpoint is not authenticated. */
    graphScopes?: string[];
    /** Defaults to sessionStorage so redirect login survives a page reload. */
    cacheLocation?: 'memoryStorage' | 'sessionStorage' | 'localStorage';
    /** Optional UI hint only; never used as a credential destination allowlist. */
    domainWildcard?: string;
    redirectUri?: string;
  };
}

export type AuthConfig = ApiAuthConfig | MsalAuthConfig;
export const AUTH_CONFIG = new InjectionToken<AuthConfig>('PBH_AUTH_CONFIG');

export function validateAuthConfig(config: AuthConfig): AuthConfig {
  if (!config || !['api', 'msal'].includes(config.authType)) {
    throw new Error('A supported authType is required.');
  }
  if (!config.apiBaseUrl || config.apiBaseUrl.includes('\\') || config.apiBaseUrl.startsWith('//') ||
    (!/^[a-z][a-z\d+.-]*:/i.test(config.apiBaseUrl) && !config.apiBaseUrl.startsWith('/'))) {
    throw new Error('apiBaseUrl must be an HTTP(S) URL or a root-relative API path.');
  }
  const base = new URL(config.apiBaseUrl, 'https://pbh.invalid');
  if (!['http:', 'https:'].includes(base.protocol) || base.username || base.password || base.search || base.hash) {
    throw new Error('apiBaseUrl must be an HTTP(S) URL or root-relative path without credentials, query or fragment.');
  }
  if (config.encryption && !config.encryption.key) throw new Error('An encryption key is required.');
  if (config.authType === 'api') {
    if (!config.apiConfig?.authUrl) throw new Error('apiConfig.authUrl is required.');
    const login = new URL(config.apiConfig.authUrl, `${base.href.replace(/\/$/, '')}/`);
    if (login.origin !== base.origin || !['http:', 'https:'].includes(login.protocol) || login.username || login.password) {
      throw new Error('authUrl must belong to the API origin.');
    }
    if (config.apiConfig.headerName && !/^[!#$%&'*+.^_`|~\w-]+$/.test(config.apiConfig.headerName)) {
      throw new Error('Invalid authentication header name.');
    }
  } else {
    if (!config.msalConfig?.clientId || !config.msalConfig.scopes?.length) throw new Error('MSAL clientId and scopes are required.');
    if (config.msalConfig.cacheLocation !== undefined &&
      !['memoryStorage', 'sessionStorage', 'localStorage'].includes(config.msalConfig.cacheLocation)) {
      throw new Error('Invalid MSAL cacheLocation.');
    }
    if (config.msalConfig.graphScopes && (!config.msalConfig.graphScopes.length ||
      config.msalConfig.graphScopes.some(scope => typeof scope !== 'string' || !scope.trim()))) {
      throw new Error('graphScopes must contain non-empty scopes.');
    }
    if (new URL(config.msalConfig.authority).protocol !== 'https:') throw new Error('MSAL authority must use HTTPS.');
    if (config.msalConfig.graphApi && new URL(config.msalConfig.graphApi).protocol !== 'https:') throw new Error('graphApi must use HTTPS.');
  }
  return config;
}

export function provideAuthConfig(config: AuthConfig): Provider {
  return { provide: AUTH_CONFIG, useValue: validateAuthConfig(config) };
}

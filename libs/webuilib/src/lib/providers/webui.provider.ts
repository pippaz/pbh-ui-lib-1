import { EnvironmentProviders, inject, makeEnvironmentProviders, provideAppInitializer } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { PublicClientApplication } from '@azure/msal-browser';
import { providePrimeNG } from 'primeng/config';
import { firstValueFrom } from 'rxjs';
import { ApiAuthService, AuthConfig, AuthService, MSAL_INSTANCE, MsalAuthService, provideAuthConfig } from '../auth';
import { accountLinkingInterceptor, authInterceptor, baseUrlInterceptor, httpErrorInterceptor } from '../interceptors';
import { PbhThemePreset } from '../theme.preset';
import { providePbhFormly } from './formly.provider';

/** Includes HttpClient and its interceptor chain; do not register these interceptors twice. */
export function providePbhWebUiLib(authConfig: AuthConfig): EnvironmentProviders {
  const configProvider = provideAuthConfig(authConfig);
  return makeEnvironmentProviders([
    configProvider,
    providePbhFormly(),
    providePrimeNG({ theme: { preset: PbhThemePreset } }),
    { provide: AuthService, useExisting: authConfig.authType === 'api' ? ApiAuthService : MsalAuthService },
    provideAppInitializer(() => firstValueFrom(inject(AuthService).initialize())),
    ...(authConfig.authType === 'msal' ? [{
      provide: MSAL_INSTANCE,
      useFactory: () => new PublicClientApplication({
        auth: {
          clientId: authConfig.msalConfig.clientId,
          authority: authConfig.msalConfig.authority,
          ...(authConfig.msalConfig.redirectUri ? { redirectUri: authConfig.msalConfig.redirectUri } : {}),
        },
        cache: { cacheLocation: authConfig.msalConfig.cacheLocation ?? 'sessionStorage' },
        system: { allowPlatformBroker: false },
      }),
    }] : []),
    provideHttpClient(withInterceptors([baseUrlInterceptor, authInterceptor, accountLinkingInterceptor, httpErrorInterceptor])),
  ]);
}

export const provideWebUiLib = providePbhWebUiLib;

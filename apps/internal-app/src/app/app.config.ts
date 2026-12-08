import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZoneChangeDetection,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { appRoutes } from './app.routes';
import { providePbhWebUiLib } from '@pbh/web-ui-lib';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(appRoutes),
    providePbhWebUiLib({
      authType: 'api',
      apiBaseUrl: '/api',
      apiConfig: { authUrl: 'auth', headerName: 'Authorization' },
    }),
  ],
};

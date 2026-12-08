# @pbh/web-ui-lib

MIT-licensed Angular 20 standalone components, configurable authentication,
dynamic forms, and application services. No company endpoints, tenant IDs,
support contacts, directorates, or wards are embedded in the library.

## Installation

Once published to your registry:

```sh
npm install @pbh/web-ui-lib
```

Install the peer dependencies declared in the package manifest: Angular 20
common/core/forms/router/platform-browser, PrimeNG 20, `@primeuix/themes` 1,
RxJS 7.8, Formly 8 core/primeng, `signature_pad` 5, `crypto-js` 4, and
SignalR 9. MSAL Angular/browser 4 are direct dependencies.
Microsoft Graph Toolkit is an optional peer for applications that use it.
Font Awesome 7 is optional; include its CSS in your application if using its icons.

### Styles

Import CSS from your application's global stylesheet, not a TypeScript side-effect import:

```css
@import '@pbh/web-ui-lib/styles';
```

The export resolves to compiled Tailwind CSS at `lib/assets/styles/index.css`.
Use the `.dark` class for dark mode and override `--pbh-surface`, `--pbh-text`,
`--pbh-border`, and `--pbh-primary` to customize shared colors.
Consumers using additional Tailwind utilities must generate those utilities
in their own applications. `PbhThemePreset` provides the PrimeNG theme preset.

## Authentication setup

```ts
import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { AuthConfig, AuthGuard, getAuthRoutes, providePbhWebUiLib } from '@pbh/web-ui-lib';

const authConfig: AuthConfig = {
  authType: 'api',
  apiBaseUrl: 'https://api.example.com/api',
  apiConfig: { authUrl: 'auth', headerName: 'Authorization' },
  supportEmail: 'support@example.com',
};

export const appConfig: ApplicationConfig = {
  providers: [
    providePbhWebUiLib(authConfig),
    provideRouter([
      ...getAuthRoutes('api'),
      // { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
    ]),
  ],
};
```

`providePbhWebUiLib` installs the HTTP client and interceptor chain. Do not register
the library interceptors a second time. `provideAuthConfig` is also available for
hosts composing providers themselves; they must additionally provide `AuthService`
and their desired HTTP interceptors.

For Azure AD, replace the authentication configuration:

```ts
const authConfig: AuthConfig = {
  authType: 'msal',
  apiBaseUrl: 'https://api.example.com/api',
  msalConfig: {
    clientId: 'your-client-id',
    authority: 'https://login.microsoftonline.com/your-tenant',
    scopes: ['api://your-api/access'],
    redirectUri: 'https://app.example.com',
    graphApi: 'https://graph.microsoft.com/v1.0',
    graphScopes: ['User.Read'],
    cacheLocation: 'sessionStorage',
    domainWildcard: 'https://*.example.com',
  },
};
```

Configure the redirect URI in your tenant. `MsalAuthService` initializes MSAL,
handles redirects, signs in and out, and acquires tokens. `AuthContext` exposes
readonly signals for user, roles, permissions, and authentication state.
`AuthGuard` and `ApiAuthGuard` return router redirects rather than imperative navigation.

### Security boundaries

- Only HTTP(S) API destinations matching the configured origin **and path boundary**
  receive API credentials. MSAL additionally supports the explicitly configured Graph
  endpoint. Protocol-relative and third-party URLs never receive API credentials.
- `domainWildcard` is a UI hint, not a credential allowlist.
- API tokens default to memory storage. API persistence requires explicitly selecting
  `persistence: 'localStorage'`. Optional encryption only obfuscates browser data:
  a key delivered to a browser is not secret and does not protect against XSS.
- MSAL defaults to session storage so redirect login survives navigation and reload.
  Set `msalConfig.cacheLocation` explicitly to `memoryStorage` or `localStorage`
  if required. Memory caching does not survive reload; browser persistence is
  accessible to same-origin scripts and must not be treated as an XSS defense.
- Authentication guards and client-side roles are UI controls, not authorization
  boundaries. The server must enforce authorization and validate tokens.
- Account linking is opt-in through the interceptor's callback token; arbitrary
  HTTP 403 errors do not redirect users automatically.
- HttpErrorInterceptor supports an optional error callback and does not log tokens
  or raw backend responses.

## Components

```ts
import { Component } from '@angular/core';
import { PbhPage, PbhCard, PbhButton } from '@pbh/web-ui-lib';

@Component({
  selector: 'app-example',
  standalone: true,
  imports: [PbhPage, PbhCard, PbhButton],
  template: `
    <pbh-page>
      <h1 header>Welcome</h1>
      <div toolbar>Actions</div>
      <pbh-card title="Welcome">
        <p>Application content</p>
        <pbh-button (click)="onAction()">Action</pbh-button>
      </pbh-card>
      <small footer>Application footer</small>
    </pbh-page>
  `,
})
export class ExampleComponent {
  onAction() { /* application action */ }
}
```

Layout exports include `PbhPage`, `PbhNavbar`, `PbhPageToolbar`, `PbhCard`,
`PbhDialog`, `PbhButton`, `PbhTag`, `PbhAppLoader`, `PbhEnvironmentBadge`, and `PbhUser`.
Page exports include `PbhLoginPage`, `PbhLandingPage`, `PbhErrorPage`, and
`PbhAccountLinkPage`. Dialogs include `PbhDocumentDialog` and `PbhConfirmation`.
`PbhShowCapsLockWarning` exposes caps-lock state for password input warnings.

Form controls implement ControlValueAccessor and expose labels, disabled state,
hints, errors, and touched/change notifications: `PbhSelect`, `PbhDateRange`,
`PbhEmailList`, `PbhUserList`, `PbhSecurityPassword`, `PbhSignaturePad`,
`PbhOrgInput`, `PbhChipsInput`, `PbhInputToggle`, and `PbhFilterControl`.
Use them with ReactiveFormsModule and `[formControl]` or `formControlName`.
Supply organization, region, and user options from your application; asynchronous
data can be delivered through Angular's async pipe.
Signature capture uses `signature_pad` and releases its canvas/event resources.
Document viewing previews raster images and plain text/JSON without bypassing Angular
URL sanitization. Other formats, including PDF, remain download-only. File selection
emits the selected file for the host application to upload and validate; the library
does not assume an upload endpoint.

## Formly

```ts
import { Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { FormlyForm } from '@ngx-formly/core';
import { FormlyService, providePbhFormly } from '@pbh/web-ui-lib';

// Include providePbhFormly() in your root providers when composing providers manually.
@Component({
  selector: 'app-form',
  standalone: true,
  imports: [ReactiveFormsModule, FormlyForm],
  template: `<formly-form [form]="definition.form" [fields]="definition.fields" [model]="definition.model" />`,
})
export class ExampleForm {
  readonly definition = inject(FormlyService).generateForm([
    { key: 'recipients', type: 'formly-email-list', props: { label: 'Recipients', required: true } },
    { key: 'assignee', type: 'formly-user-list', props: { label: 'Assignee', options: [] } },
  ]);
}
```

`generateForm` returns `{ form, fields, model }`; it clones field definitions
before passing them to Formly. `FormlyFieldMapper` validates nested definitions.
Standard and `pbh-*` aliases are available alongside `formly-*` types.
Legacy organization/ward/directorate/financial-period fields use consumer-supplied
generic options rather than built-in business rules.

## Services, pipes, and utilities

- `UserService` (`PbhUserService`), `ApplicationsService`, and `LookupService` load
  configurable resources. Override endpoints with
  `provideLibraryDataConfig({ usersEndpoint: 'users', applicationsEndpoint: 'applications', lookupsEndpoint: 'lookups' })`.
- `FilterService`, `PagingFilterService`, and `FilterBarService` manage generic criteria
  and paging without mutating input collections.
- `TriggerService` exposes cross-component events; `BaseHub` manages SignalR connections.
- `MessageService.messages$` exposes toast events. `ConfirmationService.confirm()`
  returns an observable; render `confirmation$` and call `resolve()` in your host UI.
- `FileDownloadService` handles blob downloads, safe filenames, and object URL cleanup.

Public pipes cover validation errors, key/value display and lookup, searching,
table filtering, severity, file icons, generic organization/region display,
user display, and converting numbers to words.
Utilities expose Angular validators, regex patterns, query parameters, safe validation
error formatting, immutable array helpers, string helpers, and date formatting.
All APIs and models are exported from `@pbh/web-ui-lib`.

## Testing and builds

```ts
import { TestBed } from '@angular/core/testing';
import { AuthService, UserService } from '@pbh/web-ui-lib';
import { MockAuthService, MockUserService } from '@pbh/web-ui-lib/testing';

TestBed.configureTestingModule({
  providers: [
    { provide: AuthService, useClass: MockAuthService },
    { provide: UserService, useClass: MockUserService },
  ],
});
```

Testing exports also include API/MSAL and application/lookup mocks.
From the workspace root run `npm test`, `npm run lint`, and `npm run build`.
`npm run storybook` starts stories on port 6006.
The Angular Package Format build emits FESM JavaScript, declarations, the testing
entry point, compiled CSS, license, and package metadata under `dist/libs/webuilib`.
Publishing and release tagging are maintainer operations; no registry publication
or production certification is implied by a successful local build.

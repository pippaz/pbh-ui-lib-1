import { Component, DestroyRef, inject, Input } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AUTH_CONFIG, AuthService, safeRedirectPath } from '../auth/index';

@Component({ selector: 'pbh-login-page', standalone: true, imports: [FormsModule], template: `<main><h1>Sign in</h1><form (ngSubmit)="login()">@if (config?.authType !== 'msal') { <label for="pbh-username">Username</label><input id="pbh-username" name="username" autocomplete="username" [(ngModel)]="username" required><label for="pbh-password">Password</label><input id="pbh-password" name="password" type="password" autocomplete="current-password" [(ngModel)]="password" required> }<button type="submit" [disabled]="loading">Sign in</button>@if (error) { <p role="alert">{{ error }}</p> }</form><ng-content></ng-content></main>` })
export class PbhLoginPage {
  private readonly auth = inject(AuthService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly router = inject(Router, { optional: true });
  private readonly route = inject(ActivatedRoute, { optional: true });
  readonly config = inject(AUTH_CONFIG, { optional: true });
  username = '';
  password = '';
  loading = false;
  error = '';
  login(): void {
    if (this.loading) return;
    this.loading = true;
    this.error = '';
    this.auth.login(this.config?.authType === 'msal' ? undefined : { username: this.username, password: this.password })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: user => {
          this.loading = false;
          this.password = '';
          if (user && this.router) void this.router.navigateByUrl(safeRedirectPath(this.route?.snapshot.queryParamMap.get('redirect')));
        },
        error: () => { this.loading = false; this.error = 'Sign in failed.'; }
      });
  }
}

@Component({ selector: 'pbh-landing-page', standalone: true, template: `<main><h1>{{ title }}</h1><ng-content></ng-content></main>` })
export class PbhLandingPage { @Input() title = 'Welcome'; }

@Component({ selector: 'pbh-error-page', standalone: true, template: `<main><h1>{{ title }}</h1><p>{{ message }}</p><ng-content></ng-content>@if (config?.supportEmail) { <p>Contact: {{ config?.supportEmail }}</p> } @if (config?.supportPhone) { <p>{{ config?.supportPhone }}</p> }</main>` })
export class PbhErrorPage { @Input() title = 'Something went wrong'; @Input() message = ''; readonly config = inject(AUTH_CONFIG, { optional: true }); }

@Component({ selector: 'pbh-account-link-page', standalone: true, template: `<main><h1>{{ title }}</h1><ng-content></ng-content>@if (config?.supportEmail) { <p>Contact: {{ config?.supportEmail }}</p> } @if (config?.supportPhone) { <p>{{ config?.supportPhone }}</p> }</main>` })
export class PbhAccountLinkPage { @Input() title = 'Link your account'; readonly config = inject(AUTH_CONFIG, { optional: true }); }

import { Injectable, inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { Observable, catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';
import { safeRedirectPath } from './auth-url';

@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  canActivate(_route: ActivatedRouteSnapshot, state: RouterStateSnapshot): Observable<boolean | UrlTree> {
    const login = () => this.router.createUrlTree(['/login'], { queryParams: { redirect: safeRedirectPath(state.url) } });
    return this.auth.initialize().pipe(map(() => this.auth.isAuthenticated() || login()), catchError(() => of(login())));
  }
}

@Injectable({ providedIn: 'root' })
export class ApiAuthGuard extends AuthGuard {}

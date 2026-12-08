import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { AUTH_CONFIG, AuthService } from '../auth/index';
import { PbhLoginPage } from './pages';

describe('login page', () => {
  it('starts MSAL login without requiring credentials', () => {
    const login = jest.fn(() => of(null));
    TestBed.configureTestingModule({ providers: [
      { provide: AuthService, useValue: { login } },
      { provide: AUTH_CONFIG, useValue: { authType: 'msal' } }
    ] });
    const fixture = TestBed.createComponent(PbhLoginPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input')).toBeNull();
    fixture.componentInstance.login();
    expect(login).toHaveBeenCalledWith(undefined);
  });
  it('navigates to a safe redirect on successful API login', () => {
    const navigateByUrl = jest.fn();
    TestBed.configureTestingModule({ providers: [
      { provide: AuthService, useValue: { login: () => of({ id: '1' }) } },
      { provide: Router, useValue: { navigateByUrl } },
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({ redirect: '//evil.example' }) } } }
    ] });
    const fixture = TestBed.createComponent(PbhLoginPage);
    fixture.componentInstance.login();
    expect(navigateByUrl).toHaveBeenCalledWith('/');
  });
});

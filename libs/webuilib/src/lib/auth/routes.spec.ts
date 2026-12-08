import { getAuthRoutes } from '../routes';

describe('authentication routes', () => {
  it('includes account linking for MSAL and by default', () => {
    expect(getAuthRoutes('msal').map(route => route.path)).toEqual(['login', 'landing', 'error', 'account-link']);
    expect(getAuthRoutes().map(route => route.path)).toEqual(['login', 'landing', 'error', 'account-link']);
  });
  it('only includes common routes for API authentication', () => {
    expect(getAuthRoutes('api').map(route => route.path)).toEqual(['login', 'landing', 'error']);
  });
});

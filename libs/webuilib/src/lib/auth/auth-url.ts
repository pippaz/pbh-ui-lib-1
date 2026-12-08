import { AuthConfig } from './auth.config';

export function isRelativeUrl(url: string): boolean {
  return !/^[a-z][a-z\d+.-]*:/i.test(url) && !/^[\\/]{2}/.test(url) && !url.includes('\\');
}

export function apiUrl(config: AuthConfig, url: string): string {
  return isRelativeUrl(url)
    ? `${config.apiBaseUrl.replace(/\/$/, '')}/${url.replace(/^\//, '')}` : url;
}

export function matchesUrlBoundary(url: string, trusted: string): boolean {
  try {
    const origin = typeof location === 'undefined' ? undefined : location.origin;
    const target = new URL(url, origin);
    const base = new URL(trusted, origin);
    const path = base.pathname.replace(/\/$/, '');
    return !target.username && !target.password && target.origin === base.origin &&
      (target.pathname === path || target.pathname.startsWith(`${path}/`));
  } catch { return false; }
}

export function safeRedirectPath(value: string | null | undefined): string {
  if (!value || !value.startsWith('/') || !isRelativeUrl(value)) return '/';
  try {
    const parsed = new URL(value, 'https://pbh.invalid');
    return parsed.origin === 'https://pbh.invalid' ? parsed.pathname : '/';
  } catch { return '/'; }
}

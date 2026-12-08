import { APP_INITIALIZER } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { providePbhWebUiLib } from '../providers/webui.provider';
import { AuthContext } from './auth.context';
import { AuthService } from './auth.service';
import { AuthStorageService } from './auth-storage.service';

jest.mock('../theme.preset', () => ({ PbhThemePreset: {} }));
jest.mock('../providers/formly.provider', () => ({ providePbhFormly: () => [] }));

describe('library authentication initialization', () => {
  it('restores persisted API state before application initialization completes', async () => {
    TestBed.configureTestingModule({ providers: [providePbhWebUiLib({
      authType: 'api', apiBaseUrl: '/api', apiConfig: { authUrl: 'auth' },
      persistence: 'localStorage', encryption: { key: 'test-key', storageKey: 'test-initializer-state' },
    })] });
    const storage = TestBed.inject(AuthStorageService);
    storage.write({
      token: 'test-session-value',
      user: { id: 'test', username: 'test', roles: [], permissions: [] },
    });
    const initializers = TestBed.inject(APP_INITIALIZER);
    await Promise.all(initializers.map(initializer => TestBed.runInInjectionContext(initializer)));
    expect(TestBed.inject(AuthContext).user()?.id).toBe('test');
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(true);
    storage.clear();
  });
});

import { readFileSync } from 'node:fs';
import { join } from 'node:path';

describe('published package contract', () => {
  const readJson = (name: string) =>
    JSON.parse(readFileSync(join(__dirname, '..', name), 'utf8'));

  it('publishes the company-agnostic name and Angular 20 release', () => {
    const manifest = readJson('package.json');
    expect(manifest.name).toBe('@pbh/web-ui-lib');
    expect(manifest.version).toMatch(/^20\.1\.\d+$/);
    expect(manifest.license).toBe('MIT');
    expect(manifest.peerDependencies['@angular/core']).toMatch(/20\./);
    expect(manifest.dependencies['@azure/msal-browser']).toBeDefined();
  });

  it('exports compiled CSS and retains it as a side effect', () => {
    const manifest = readJson('package.json');
    expect(manifest.exports['./styles'].default).toBe(
      './lib/assets/styles/index.css',
    );
    expect(manifest.sideEffects).toContain('**/*.css');
    expect(readJson('ng-package.json').assets).toContainEqual({
      input: '.generated/styles',
      glob: '**/*.css',
      output: 'lib/assets/styles',
    });
  });

  it('provides an independent testing entry point', () => {
    const testing = JSON.parse(
      readFileSync(
        join(__dirname, '..', 'testing', 'ng-package.json'),
        'utf8',
      ),
    );
    expect(testing.lib.entryFile).toBe('src/index.ts');
  });
});

# PBH Web UI Library

Company-agnostic Angular 20 components, authentication, dynamic forms, and services.
The publishable MIT package is **`@pbh/web-ui-lib`**, version **20.1.0**.
The private Nx workspace is `@pbh-web-ui-lib20/source`.

## Develop

Requires Node.js 22.12+ and npm.

```sh
npm ci
npm run build
npm test
npm run lint
npm start
npm run storybook
npm run build-storybook
npm run format
```

Nx equivalents: `npx nx build webuilib`, `npx nx test webuilib`,
`npx nx lint webuilib`, and `npx nx serve internal-app`.
The showcase runs on port 4200; Storybook runs on port 6006.

## Structure

- `libs/webuilib/src/lib`: public standalone components, auth, Formly, services, pipes, utilities.
- `libs/webuilib/src/styles`: Tailwind 3 and theme CSS variables.
- `libs/webuilib/testing`: separately packaged mock services.
- `apps/internal-app`: reactive-form and layout showcase.
- `libs/webuilib/.storybook`: component stories and configuration.

See [consumer setup and API documentation](libs/webuilib/README.md).
Release notes are recorded in [CHANGELOG.md](CHANGELOG.md).
Build output is `dist/libs/webuilib`; generated assets and dependencies are ignored.
The package has not been published by this implementation. Registry publishing,
release tagging, and GitHub releases require maintainer approval and credentials.

## Release

1. Update the version in the workspace and library manifests using semantic versioning.
2. Record release notes, run tests/lint and production builds, and inspect `npm pack --dry-run`
   from `dist/libs/webuilib`.
3. Publish the built package to the approved registry and tag the release `v20.1.x`.

Dependency overrides in the workspace select patched transitive build/test packages;
they are not shipped in the library manifest. Revalidate builds and tests when updating them.

# Joppa Angular Frontend

Joppa is an Angular 22 application for route volunteers and administrators. It manages route sessions, camps, clients, service interactions, heating equipment, reports, and admin operations.

The project was originally generated with an old Angular CLI version but has been upgraded to Angular 22 dependencies. Use the npm scripts and Angular 22 commands in this guide, not the Angular 1-era `ng build -prod` examples.

## Requirements

- Node.js 26.x
- npm 11.x
- Chrome/Chromium for Karma tests
- A running Joppa Rails API for data-backed development

Use these supported Node.js and npm major versions for predictable dependency resolution and Heroku-26 compatibility. The Heroku builds were verified with Node.js 26.14.0 and npm 11.21.3.

## Local setup

From Windows PowerShell:

```powershell
cd C:\Users\wilso\source\repos\Joppa\JoppaTest
npm ci
npm run devStart
```

`npm ci` installs the exact dependency versions recorded in `package-lock.json`. If Node.js or npm was just installed or upgraded, open a new terminal and confirm `node --version` and `npm --version` before installing.

The development server opens `http://localhost:4200/`.

The default environment is `src/environments/environment.ts` and targets:

```text
http://localhost:3000/
```

Start the Rails API on port 3000 before using login or data screens.

## npm scripts

| Command | Purpose |
|---|---|
| `npm run devStart` | Serve the local environment and open a browser |
| `npm run serve:test` | Serve against `joppa-api-test.herokuapp.com` |
| `npm run build` | Build using the default local environment |
| `npm run build:test` | Build with the test API URL |
| `npm run build:prod` | Build with the production API URL |
| `npm start` | Run the Express static server from `dist/` |
| `npm test -- --watch=false --browsers=ChromeHeadless` | Run Karma/Jasmine unit tests once in headless Chrome |
| `npm run lint` | Currently unavailable; the Angular workspace has no lint target |
| `npm run e2e` | Currently unavailable; Angular CLI 22 no longer provides the configured Protractor builder |

The test and production build configurations replace `src/environments/environment.ts` through `angular.json`.

## API environments

| File | API |
|---|---|
| `environment.ts` | `http://localhost:3000/` |
| `environment.test.ts` | `https://joppa-api-test.herokuapp.com/` |
| `environment.prod.ts` | `https://joppa-api-prod.herokuapp.com/` |

Never place credentials or secrets in environment files. Those files are compiled into browser-delivered JavaScript.

## Authentication modes

The login page supports both systems while the app transitions to modern admin authentication:

- **Admin login:** posts email/password to `/admin_login`, stores the returned admin token, expiration, email, and role in `localStorage`, and uses first-login password-change flow.
- **Legacy login:** posts a shared password to `/attemptLogin`, stores `apiToken` and `isAdmin`, and supports volunteer/admin routing.

The route guards are in `src/app/guards/login.guard.ts`:

- `IsLoggedInGuard` requires `apiToken`; it also honors modern token expiration.
- `IsAdminGuard` accepts the modern admin role or the legacy `isAdmin=true` flag.
- `IsSuperAdminGuard` requires `adminRole === "super_admin"`.

Treat `localStorage` authentication as legacy browser state. It is not a substitute for server-side authorization.

## Application structure

The app is a monolithic Angular application:

- `src/app/app.module.ts` declares all components.
- `src/app/app-routing.module.ts` defines the route and guard map.
- `src/app/services/main.service.ts` contains most route, report, and authentication HTTP calls.
- `src/app/services/client.service.ts` contains client-focused operations.
- `src/app/state-management/` contains a small NgRx-style reducer/store implementation.
- `src/app/models/` contains TypeScript domain types.
- `src/app/insert-modals/` contains reusable client/camp record dialogs.
- `src/app/admin-reports/` contains admin reporting screens.
- `src/assets/` contains static assets.
- `e2e/` contains legacy Protractor tests.

There are no feature modules. Before adding a component or route, check `app.module.ts` and `app-routing.module.ts`.

Read [docs/architecture.md](docs/architecture.md) for the full request and state flow.

## Core volunteer workflow

1. Sign in through Admin Login or Legacy Login.
2. Create or resume a `RouteInstance` for a route and optional heat route.
3. Open camps for that route.
4. Review or update active clients.
5. Record attendance/service interactions.
6. Add notes and requested items or update associated client records.
7. End the route instance or continue it on another device.

Route state is stored in `localStorage` as `routeInstance`, `routeId`, `heatRoute`, and `primary_device`.

## Development patterns

- Add API calls to the existing services rather than calling `HttpClient` directly in components.
- Include the token through `MainService.buildAuthHeaders()` or the existing service header logic.
- Use `takeUntil(destroy$)` for component subscriptions.
- Unsubscribe in `ngOnDestroy` when a component creates a manual subscription.
- Keep route paths centralized in `app-routing.module.ts`.
- Update the relevant guards when a route changes role requirements.
- Preserve legacy shared-login behavior unless the backend feature is being replaced.
- Be cautious with `localStorage.clear()` because it removes route-session state as well as auth state.

## Testing

Unit tests use Karma/Jasmine and conventionally live beside components or services as `*.spec.ts`.

```bash
npm test -- --watch=false --browsers=ChromeHeadless
```

All 91 specs passed with Node.js 26.14.0/npm 11.21.3 during the Heroku-26 upgrade. The lint script has no configured Angular lint target, and the Protractor e2e builder is unavailable in Angular CLI 22; use manual smoke testing for end-to-end verification.

For behavior changes, add a focused `.spec.ts` covering the component/service behavior rather than only checking that files compile.

## Heroku deployment and static server

Heroku runs `heroku-postbuild`, which invokes `scripts/heroku-build.js`. The app's `JOPPA_BUILD_TARGET` config var must be `test` or `prod`; this selects the corresponding `build:test` or `build:prod` script. The test and production apps use separate Heroku Git remotes:

| App | Git remote | Build target | API |
|---|---|---|---|
| `joppa-ui-test` | `testheroku` | `test` | `joppa-api-test.herokuapp.com` |
| `joppa-ui-prod` | `heroku` | `prod` | `joppa-api-prod.herokuapp.com` |

Both apps have been upgraded to the Heroku-26 stack, and the test and production deployments completed successfully. The test app was deployed and smoke-tested before production. For future releases, use the test app first:

```bash
heroku apps:info -a joppa-ui-test
heroku stack -a joppa-ui-test
heroku config:get JOPPA_BUILD_TARGET -a joppa-ui-test
git push testheroku <branch>:main
```

Confirm the app and build target before pushing. If switching an app to a different stack, set it explicitly and verify the selected stack before deploying, for example:

```bash
heroku stack:set heroku-26 -a joppa-ui-test
heroku stack -a joppa-ui-test
```

After deploying to test, review the build output and release, then smoke-test login and read-only views. Check browser Network requests target the test API and inspect runtime logs:

```bash
heroku releases -a joppa-ui-test
heroku logs --tail -a joppa-ui-test
```

Deploy to production only after test validation and approval. Verify the production app, stack, and `JOPPA_BUILD_TARGET=prod` before pushing `main` to the `heroku` remote. Smoke-test production with read-only workflows and confirm requests use the production API. Avoid write/delete workflows against production during validation.

```bash
heroku apps:info -a joppa-ui-prod
heroku stack -a joppa-ui-prod
heroku config:get JOPPA_BUILD_TARGET -a joppa-ui-prod
git push heroku main
heroku releases -a joppa-ui-prod
heroku logs --tail -a joppa-ui-prod
```

The Windows postbuild wrapper may not resolve `npm.cmd` when run locally. For local checks, invoke `npm run build:test` or `npm run build:prod` directly; the Heroku Linux deployment has verified the postbuild hook.

`server.js` serves `dist/` and rewrites unknown routes to `index.html`, which supports Angular path routing.

## Safety

- Do not test destructive utilities against real data.
- Prefer `build:test` and `serve:test` while developing against remote services.
- Verify the environment before creating clients or route records.
- Never commit API credentials or personal data.
- Production build output is browser-visible: do not include secrets.
- Do not deploy unless the task explicitly asks for deployment.

See [AGENTS.md](AGENTS.md) for repository-specific agent constraints and [docs/architecture.md](docs/architecture.md) for developer architecture.

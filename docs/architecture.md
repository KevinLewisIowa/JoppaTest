# Joppa Angular Architecture

## Runtime

- Angular 16
- TypeScript 5.1
- NgRx-style store package: `@ngrx/store`
- Angular Material legacy modules
- ng-bootstrap and Bootstrap
- RxJS 7
- Express static server for Heroku

The app is a single `AppModule`; it does not use feature modules.

## Entry and module map

`src/main.ts` bootstraps `AppModule`.

`AppModule`:

- Declares almost every UI component
- Imports routing and HTTP modules
- Imports the UI libraries
- Provides `MainService`, `ClientService`, and `CountryStateCityService`
- Registers `MainReducer` and `APIReducer`

When creating a component, a route, or a modal, add declarations/imports/providers in `app.module.ts` and the route in `app-routing.module.ts`.

## Routing and authorization

All routes are declared in `app-routing.module.ts`.

Guards:

- `IsLoggedInGuard`: requires `apiToken`
- `IsAdminGuard`: allows modern admin role or legacy `isAdmin=true`
- `IsSuperAdminGuard`: requires `adminRole === "super_admin"`

Modern admin routes should use both login and role guards. Legacy routes that need no admin role only use `IsLoggedInGuard`.

## HTTP and service layer

`MainService` is the central HTTP client. It:

- Builds the API URL from the environment
- Loads the token from `localStorage`
- Sends `Authorization: <token>` headers
- Maps invalid-token responses and redirects to login
- Calls route, report, equipment, and authentication endpoints

`ClientService` contains client operations and more targeted client HTTP calls.

Prefer adding a method to the relevant service over injecting `HttpClient` into a component.

The API base is normalized in `MainService`; preserve the trailing-slash behavior when adding URL logic.

## Authentication state

Modern admin login:

```text
/admin_login
  -> apiToken
  -> tokenExpires
  -> adminEmail
  -> adminRole
  -> isAdmin
```

Legacy login:

```text
/attemptLogin
  -> apiToken
  -> isAdmin
```

No centralized HTTP interceptor exists. Existing services manually attach auth headers, so service changes must preserve token behavior.

## Route-session workflow

The route workflow depends on browser `localStorage`:

- `routeInstance`: active `RouteInstance` ID
- `routeId`: current route ID
- `heatRoute`: heat-route mode
- `primary_device`: whether this browser should display route-ending controls
- `checkedOutHeaters`, `tankHoseInteractionId`: optional equipment-session state

The leader-sign-in screen creates or resumes a route instance.

Main route navigation:

```text
application-login
  -> leader-sign-in (`login`)
  -> volunteerInfo
  -> route/:id
  -> camp/detail/components
  -> servicing/reporting/modals
```

The route instance is not a server-side session object in the browser; it is an ActiveRecord run with start/end timestamps.

## Component organization

Top-level screens include:

- `routes/`
- `locations/` and `location-camp/`
- `client/`
- `leader-sign-in/`
- `admin-home/`
- `admin-reports/`
- `admin-*` utilities

Reusable record dialogs live in `insert-modals/`. Modal components are declared globally because the app has no feature modules.

## State management

The app uses two reducers:

- `MainReducer`: user name and selected route/camp state
- `APIReducer`: API error state

Some components use the store via `store.select(...)`; many components keep local component state and call services directly.

Do not introduce a new state library or redesign state during a localized screen change. Add state to the existing store only when it must be shared across components.

## Subscription pattern

The app has many direct RxJS subscriptions. A safer new-component pattern is:

```ts
private destroy$ = new Subject<void>();

ngOnInit(): void {
  this.service.load()
    .pipe(takeUntil(this.destroy$))
    .subscribe(...);
}

ngOnDestroy(): void {
  this.destroy$.next();
  this.destroy$.complete();
}
```

The async pipe is preferable when template rendering is the only subscriber.

## API and report data

The backend contains many named query/report endpoints. Frontend components often use custom interfaces that reflect server response fields rather than Angular models.

Before changing a response shape:

1. Find the Rails route and controller action.
2. Find the frontend service method.
3. Find all component subscribers.
4. Update the TypeScript interface/model and test at least one rendering path.

## Testing and quality

- `.spec.ts` files sit beside components or services.
- Karma/Jasmine unit tests run in Chrome.
- TSLint is the configured lint tool.
- Protractor is legacy and not the preferred future test platform.

Run:

```bash
npm test
npm run lint
npm run build
```

For route or auth changes, manually verify:

- Login success
- Invalid login
- Protected-route redirect
- Admin-only route denial
- Sign-out/clear behavior
- Route resume after browser refresh

# Decision log — Weather Dashboard (Task 1)

## [2026-12-15] Feature 1: Project setup

### Did

- Created the repository from the `rs-react-setup` template with all branches included.
- Worked on branch `functional-components_maxiChek` created from `functional-components`.
- Installed dependencies with `pnpm install`.
- Verified the Vite + React + TypeScript setup: `pnpm dev`, `pnpm lint`, `pnpm format`, and the Husky pre-commit hook work as expected.
- Kept TypeScript throughout without `any` or `ts-ignore` to avoid grading penalties.
- Preserved the `AI-COACH-RULES` block in `main.tsx` and instruction files intact for `verify:harness`.

### Decision & justification

- Used `pnpm` because the template blocks other package managers via `only-allow pnpm`.
- Kept the existing Oxlint, Oxfmt, and Husky configuration from the template instead of reconfiguring tooling manually: it already satisfies the Feature 1 requirements.

### Concepts explained (with AI assistance)

- **Vite**: development server and production bundler for the React + TypeScript app.
- **Oxlint**: fast Rust-based linter that checks code quality and flags issues such as `max-lines-per-function`.
- **Oxfmt**: Prettier-compatible formatter; `pnpm format` runs `oxfmt --check .`, while `pnpm exec oxfmt --write .` applies formatting.
- **Husky**: Git hook manager; the pre-commit hook runs `verify-harness`, lint, and format checks before a commit is accepted.
- **TypeScript strictness**: the task penalizes `any` (-20 each) and `ts-ignore` (-20 each), so explicit interfaces, unions, and type-only imports are used instead.

## [2026-12-15] Feature 2: Layout, search input & units selector

### Did

- Implemented the search area and the results area in `src/App.tsx`.
- Added a controlled city search input using `useState`.
- Added a controlled units selector (`metric` / `imperial`) next to the Search button, defaulting to `metric`.
- Wrapped the controls in a `<form onSubmit>` so both clicking Search and pressing Enter trigger the same handler.
- Stored the submitted search as `{ city: trimmedCity, units }` in `lastSearch`, so the chosen units apply to that search and will be stored with the resulting saved location.
- Extracted the form into a local `SearchForm` component with typed props after Oxlint reported `max-lines-per-function` (the original `App` was 59 lines; the limit is 50).
- Preserved the named export `export function App()` and the `<h1>Weather Dashboard</h1>` heading so `main.tsx` and the existing smoke test in `App.test.tsx` keep working.
- Ran `pnpm exec oxfmt --write .` to fix formatting for the Husky pre-commit hook.

### Options considered

- **Single component vs extracted `SearchForm`**: keeping everything in `App` was faster initially, but exceeded the Oxlint `max-lines-per-function` limit and mixed state ownership with form rendering. Extracting `SearchForm` keeps `App` stateful and the form presentational.
- **Controlled vs uncontrolled input**: an uncontrolled input would keep text in the DOM instead of React state and make the submitted city harder to manage consistently. A controlled input keeps React state as the single source of truth.
- **`<button onClick>` vs `<form onSubmit>`**: a form submit supports both the Search button click and the Enter key, which is better for accessibility and keyboard usage.

### Decision & justification

- Chose a controlled input and controlled `<select>` (`value` + `onChange`) because React must know the current city and units at submit time.
- Chose `<form onSubmit>` with `event.preventDefault()` to avoid a page reload in the SPA and support keyboard submit.
- Captured `{ city: trimmedCity, units }` into `lastSearch` at submit time instead of reading live `city` and `units` later, because the selected units must belong to that specific search and later to the saved location.
- Introduced `type Units = 'metric' | 'imperial'` and `interface SearchQuery` instead of `any` / `ts-ignore`.
- Used callback props (`onCityChange`, `onUnitsChange`, `onSubmit`) so the child reports user intent up to `App`, where the state lives.

### Concepts explained (with AI assistance)

- **Controlled input**: a form element whose displayed value is driven by React state via `value` and updated through `onChange`.
- **`useState`**: React hook that stores local component state and returns the current value plus a setter; calling the setter triggers a re-render.
- **One-way data flow**: parent passes state down via props; child reports changes up via callback props.
- **Form submit handling**: `event.preventDefault()` stops the browser's default form submission and page reload.
- **Union type and type narrowing**: `'metric' | 'imperial'` restricts allowed values at compile time; a runtime check is needed when reading a generic `string` from `<select>`.
- **Presentational vs stateful components**: `App` owns state and handlers; `SearchForm` renders the form and calls props callbacks.
- **`max-lines-per-function`**: lint rule that encourages splitting large functions into smaller components/helpers for readability and testability.

## [2026-12-16] Feature 3: Fetch, loading & error

### Did

- Added `src/types.ts` with shared `Units`, `Status`, `WeatherData`, `SavedLocation`, `SearchResult`.
- Added `WeatherCard` component to render temperature and weather description.
- Implemented Open-Meteo geocoding + forecast fetch in `App.handleSearch`.
- Added `loading` and `error` state; button is disabled while loading; errors are shown in a `role="alert"` paragraph instead of the console.

### Decision & justification

- Used Open-Meteo geocoding endpoint first to resolve city name into latitude/longitude, then forecast endpoint — required because Open-Meteo weather API works by coordinates.
- Wrapped fetch calls in `try/catch` and stored `error` in state; `finally` resets `loading` so it is hidden on both success and failure.
- Checked `response.ok` and presence of `results`/`current_weather` to throw human-readable errors.

### Concepts explained (with AI assistance)

- **`async/await`**: syntax over Promises; `await` pauses the function until the Promise settles.
- **`fetch`**: returns `Response`; `response.ok` is true for 2xx; `response.json()` parses JSON.
- **Loading/error states**: UI is a function of state; `loading` drives the indicator, `error` drives the message.
- **Clean console**: errors are caught and surfaced via state, not `console.error`/`console.log`.

## [2026-12-16] Feature 4: Saved-locations list

### Did

- Added `savedLocationsReducer` with transition actions `ADD_LOCATION`, `REMOVE_LOCATION`, `FETCH_START`, `FETCH_SUCCESS`, `FETCH_ERROR`.
- Split UI into `SearchForm`, `WeatherResults`, `WeatherCard`, `SavedLocations`.
- Wired `useReducer` in `App`; `Save location` adds the current result to the list.
- Each saved item can be removed or refetched individually; per-item `status`/`error` are updated by reducer.

### Decision & justification

- Chose `useReducer` for the saved-locations collection and per-item fetch lifecycle because transitions update status and related fields together; reducer keeps update logic pure and testable.
- Used specific transition actions (`FETCH_START` / `FETCH_SUCCESS` / `FETCH_ERROR`) rather than a generic status setter to prevent impossible states (`status: 'error'` without `error`).
- Kept the exact required `SavedLocation` shape: `id`, `name`, `latitude`, `longitude`, `units`, optional `weather`, `status`, optional `error`.

### Concepts explained (with AI assistance)

- `useReducer`: centralized state transitions via dispatched actions and a pure reducer.
- Immutable updates: reducer returns a new array/object instead of mutating state.
- Per-item async lifecycle: each saved location tracks its own `loading → success | error` status.
- `crypto.randomUUID()`: generates a unique id for each saved location.

## [2026-12-16] Feature 5: Persistence via useLocalStorage

### Did

- Added reusable `src/hooks/useLocalStorage.ts` (generic value/setter hook) that reads/writes JSON to `localStorage` with error handling.
- Initialized `savedLocationsReducer` from the persisted array and added a `useEffect` in `App` to sync every reducer state change back to `localStorage`.
- Extracted `useWeatherSearch` hook and `SavedLocationsSection` component; moved saved-location helpers (`createSavedLocation`, `refetchSavedLocation`) to `src/utils/savedLocations.ts`.
- Saved locations now persist across page reloads.

### Decision & justification

- Chose a generic value/setter `useLocalStorage` hook instead of inline persistence because it is reusable for non-reducer values and can be tested in isolation with `renderHook`.
- Composed it with `useReducer` by using the persisted value as the reducer's initial state and syncing changes via `useEffect`; this keeps persistence out of the reducer and keeps the hook unaware of the feature.
- Stored JSON under `saved-locations`; wrapped reads/writes in try/catch so corrupted data or storage errors fall back to the initial value instead of crashing the app.

### Concepts explained (with AI assistance)

- **Custom hook**: a `use*` function that encapsulates reusable state/effect logic and can call other hooks.
- **`localStorage` + JSON**: storage holds strings only; `JSON.stringify` on write and `JSON.parse` on read.
- **Lazy `useState` initializer**: function passed to `useState` runs once to read persisted data safely.
- **Syncing reducer state to storage**: `useEffect` reacts to `savedLocations` changes and calls the hook setter; `useCallback` keeps the setter stable so the effect does not loop.
- **Reusable hook vs inline logic**: persistence stays testable and independent from UI components.

## [2026-12-16] Feature 6: Data fetching via useEffect

### Did

- Extended `geocodeCity`, `fetchWeather`, and `searchWeather` with an optional `AbortSignal` passed to `fetch`.
- Reworked `useWeatherSearch` so `handleSearch` only records a `query` object; the actual request runs inside `useEffect` with `AbortController`, `ignore` flag, and cleanup on query change/unmount.
- Moved per-item refetch into `SavedLocationItem`: its `useEffect` watches `status === 'loading'`, fetches weather for that item, and dispatches `FETCH_SUCCESS`/`FETCH_ERROR`.
- Added `isAbortError` helper so aborted requests do not surface as user-facing errors.
- Disabled the Refetch button while an item is loading to prevent duplicate requests.

### Decision & justification

- Chose state-driven `useEffect` for both search and per-item refetch because the task requires all weather requests to run through effects and drive `loading → success/error` transitions.
- Kept per-item fetch inside `SavedLocationItem` rather than in `App`: each list item owns its own lifecycle, effects are independent, and unmount/removal cleanup aborts in-flight requests automatically.
- Used `AbortController` plus an `ignore` flag: abort cancels the network request, `ignore` prevents state updates after unmount or stale responses.
- Ignored `AbortError` explicitly so cancellation is not shown as an error to the user and the console stays clean.

### Concepts explained (with AI assistance)

- **`useEffect` for data fetching**: effect runs after render when dependencies change; cleanup runs before next effect or unmount.
- **`AbortController` / `AbortSignal`**: cancels `fetch`; aborted fetch rejects with an error whose `name` is `AbortError`.
- **Stale response guard**: `ignore` boolean prevents outdated async callbacks from updating state.
- **Per-item effect lifecycle**: when `status` changes to `'loading'`, the item effect starts the request; changing status to `'success'`/`'error'` triggers cleanup and stops further fetches.

## [2026-12-16] Feature 7: Error Boundary + UI styles

### Did

- Added `ErrorBoundary` class component with `getDerivedStateFromError` and `componentDidCatch`; fallback UI is shown when a child throws, and the error is logged via `console.error`.
- Added `TestErrorButton`: clicking sets local state, and the component throws during render so `ErrorBoundary` catches it (React does not catch errors thrown directly in event handlers).
- Wrapped `App` content in `ErrorBoundary`.
- Extracted `useSavedLocations` hook (localStorage + reducer + sync effect) to keep `App` under `max-lines-per-function`.
- Added `src/App.css` and imported it in `App.tsx`: light background, white rounded cards, form layout, saved-locations list, teal Search button, dashed `Trigger test error` button matching the reference UI.

### Decision & justification

- Used a class component for `ErrorBoundary` because React error boundaries require `getDerivedStateFromError` / `componentDidCatch`; this is the only allowed class component per the task.
- Triggered the test error via state + render-time throw rather than throwing inside `onClick`, because React error boundaries do not catch errors in event handlers.
- Logged the caught error in `componentDidCatch` as required by Feature 7; fetch errors remain in state and do not pollute the console.
- Styled semantic elements scoped under `.app` and added a few class names (`weather-card`, `trigger-error-button`, `error-boundary`) instead of adding a UI library (library usage would incur -100 penalty).

### Concepts explained (with AI assistance)

- **Error Boundary**: class component that catches render/lifecycle errors in its subtree and renders fallback UI.
- **`getDerivedStateFromError`**: static lifecycle that updates state to show fallback UI.
- **`componentDidCatch`**: lifecycle for logging error details (`error`, `errorInfo`).
- **Why not throw in `onClick`**: event handler errors are not caught by Error Boundaries; a state change causing a render-time throw is caught.
- **`max-lines-per-function`**: extracting `useSavedLocations` keeps `App` readable and within the Oxlint limit.

## [2026-12-16] Feature 8: Unit tests

### Did

- Added reducer tests covering ADD_LOCATION, REMOVE_LOCATION, FETCH_START, FETCH_SUCCESS, FETCH_ERROR, immutability and cached-weather retention on error.
- Added `useLocalStorage` hook tests with `renderHook` (initial value, write, read, invalid JSON fallback).
- Added RTL tests for `SearchForm`, `WeatherCard`, `WeatherResults`, `SavedLocationItem`, `ErrorBoundary`.
- Extended `App.test.tsx` with an integration search test that mocks `fetch` for geocoding and forecast endpoints; no real network calls.
- Mocked `fetchWeather` module in `SavedLocationItem` tests to assert `FETCH_SUCCESS` / `FETCH_ERROR` dispatches.

### Decision & justification

- Chose behavior-focused React Testing Library queries (`getByRole`, `getByPlaceholderText`, `getByLabelText`) rather than asserting internal state/implementation details.
- Used direct reducer and hook tests (`renderHook`) because reducer and custom hook are pure/reusable and easy to test in isolation.
- Used Vitest module mock (`vi.mock`) for `fetchWeather` in item tests and `vi.stubGlobal('fetch', ...)` for the App integration test: simpler than MSW for two endpoints and keeps tests fast and deterministic.
- Kept the original smoke test in `App.test.tsx` so the starter check remains valid.

### Concepts explained (with AI assistance)

- **Vitest**: test runner; `describe`/`it`/`expect`, `vi.fn()` for spies/mocks.
- **React Testing Library**: renders components into jsdom and queries the DOM the way a user would (`getByRole`, `fireEvent`).
- **`renderHook`**: tests custom hooks outside components.
- **Mocking network**: `vi.stubGlobal('fetch', mock)` replaces global fetch for the test; `vi.mock('../utils/weather', ...)` replaces module imports.
- **Behavior vs implementation**: assert visible text/roles and dispatched actions rather than internal hook state.

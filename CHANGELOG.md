# Decision log — Weather Dashboard (Task 1)

## [2026-12-15] Feature 2: Layout, search input & units selector

### Decision

- Implemented Feature 2 directly in `App.tsx` using `useState` for `city` and `units`.
- Used a controlled `<input>` for the city search and a controlled `<select>` for units (`metric` / `imperial`), defaulting to `metric`.
- Used `<form onSubmit>` so both clicking "Search" and pressing Enter trigger the search handler.
- Kept the named export `export function App()` and the `<h1>Weather Dashboard</h1>` heading to preserve compatibility with `main.tsx` and the existing smoke test in `App.test.tsx`.

### Justification

- Single-component implementation is fastest and lowest-risk with the current deadline; it still satisfies Feature 2 and can be refactored when Feature 4 (saved locations) needs it.
- `<form onSubmit>` is more accessible than a plain button handler because it supports keyboard submit.
- Defaulting to `metric` is a sensible default for weather data and matches the task's unit selector requirement.

### Concepts (with AI assistance)

- Controlled input: value is driven by React state (`value` + `onChange`).
- `useState`: local component state; returns state and setter.
- Form submit handling with `event.preventDefault()` to avoid page reload.
- TypeScript union type `'metric' | 'imperial'` instead of `any`.

### Refactor (same session)

- Extracted the search form into a local `SearchForm` component inside `src/App.tsx` after `oxlint` reported `max-lines-per-function` (App was 59 lines, limit is 50).
- Ran `pnpm format` to satisfy `oxfmt --check` in the Husky pre-commit hook.
- Kept the named export `App` and the `<h1>Weather Dashboard</h1>` heading so the existing smoke test still passes.

### Concepts (with AI assistance)

- ESLint/Oxlint `max-lines-per-function`: keeping functions small improves readability and testability.
- Extracting presentational subcomponents with typed props (`SearchFormProps`) instead of growing one big component.
- Formatter (`oxfmt --check`) is part of pre-commit; `pnpm format` fixes issues automatically.

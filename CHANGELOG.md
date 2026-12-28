# Decision log — Mini-shop (Task 3)

## 2026-12-27 — State-management Pages deployment

- **Did:** Added `.github/workflows/deploy-state-management.yml` to build the current module and publish it to the `gh-pages` branch under `state-management/`, with `BASE_PATH=/rs-react-course/state-management/` and `keep_files: true`. Re-applied dynamic Vite `base` and Node types in this Task 3 starter branch so assets resolve under the subfolder.
- **Options considered:** Reuse a single deployment workflow by editing branch/subfolder vs. add a separate workflow per module. A separate file keeps the previous module’s deployment intact and isolates each task’s trigger.
- **Decision & justification:** Separate workflow for `state-management` so `functional-components` stays published on `gh-pages` thanks to `keep_files: true`; the old workflow (if present in this branch) is scoped to its own branch filter and does not run here.
- **Concepts explained:** GitHub Actions branch filters; `peaceiris/actions-gh-pages` `destination_dir` and `keep_files`; Vite `base` via `BASE_PATH`; GitHub Pages source set to `gh-pages` branch.
- **TODO:** Push and verify `https://maxichek.github.io/rs-react-course/state-management/`; future tasks repeat this pattern with new subfolder names.

## 2026-12-28 — State library choice

- **Did:** Selected Zustand for global state management (cart).
- **Options considered:** Redux Toolkit vs Zustand.
- **Decision & justification:** Zustand chosen for its minimal boilerplate, no Provider requirement, built-in `persist` middleware for localStorage, and selector-based subscriptions. Given the tight deadline and first-time experience with state libraries, Zustand reduces setup time and cognitive load.

## 2026-12-28 — Cart store shape (Zustand, normalized)

- **Did:** Installed Zustand. Created `src/store/cartStore.ts` with normalized cart state (`byId: Record<number, CartItem>`, `allIds: number[]`) and actions `addItem`, `removeItem`, `setQuantity`, `clearCart`. Added derived selectors `selectCartItems`, `selectCartCount`, `selectCartTotal`, `selectItemQuantity`. Configured `persist` middleware with key `cart-storage`. Added `useProducts` hook fetching FakeStore API.
- **Options considered:** Array-based state (`items: CartItem[]`) vs normalized state (`byId` + `allIds`). For products: store vs local hook state.
- **Decision & justification:** Normalized state chosen — O(1) access/update by id, scalable, matches professional store architecture; cost is slightly more code in selectors. Products kept in a local hook (`useProducts`) because they are server state that does not change during a session; cart is client state shared across screens, so it lives in the store. This mirrors the client-state vs server-state distinction.
- **Concepts explained:** Normalization (`byId` + `allIds`); selectors as pure derived-state functions; Zustand `set` with immutable spreads (no direct mutation); `persist` middleware; factory selector `selectItemQuantity(id)` for per-item subscriptions; `create<T>()(...)` currying for TS middleware typing.

## 2026-12-28 — Zustand v5 selector stability fix

- **Did:** Wrapped `selectCartItems` (returns a new array via `allIds.map`) with `useShallow` from `zustand/react/shallow` in the `Cart` component.
- **Why:** Zustand v5 uses `useSyncExternalStore`, which requires a stable snapshot reference. A selector returning a fresh array on every call makes `Object.is` fail, triggering "The result of getSnapshot should be cached" and an infinite update loop.
- **Concepts:** `useSyncExternalStore` snapshot stability; shallow equality via `useShallow`; primitive-returning selectors (`count`, `total`) are safe without wrapping.

## 2026-12-28 — Cart flyout (Feature 4)

- **Did:** Added `src/components/CartFlyout.tsx` — sticky flyout showing item count and total via `selectCartCount`/`selectCartTotal`; rendered at top of `App`. Styled with `position: sticky`, `aria-live="polite"`.
- **Options considered:** Hide when cart empty vs always visible; separate component vs inline in `App`.
- **Decision & justification:** Always visible (0 items — $0.00) for simpler E2E assertions and a stable DOM; separate component for isolated RTL testing and clean `App`. Sticky (not fixed) keeps flow without padding hacks. Plurals handled (`1 item` / `N items`).
- **Concepts:** `position: sticky` vs `fixed`; `aria-live="polite"` for screen-reader announcements; primitive selectors avoid `useShallow`; flyout reads global store so it survives future routing.
- **TODO:** Theme via Context (5), rationale (6), persistence verification (7), unit tests (8), E2E (9), deploy.

## 2026-12-28 — Theme via Context API (Feature 5) + Context-vs-store rationale (Feature 6)

- **Did:** Created `src/context/ThemeContext.tsx` — `ThemeProvider` holds `theme: 'light' | 'dark'` in `useState`, applies it to `document.documentElement.dataset.theme` in `useEffect`, persists to `localStorage` under key `theme`, memoizes context value with `useMemo([theme])`. Initial theme: `localStorage` → `prefers-color-scheme` → `'light'`. Created `ThemeToggle` in header. Wrapped `App` in `ThemeProvider` at root.
- **Options considered:** `'light' | 'dark'` vs `'light' | 'dark' | 'system'`; persist theme or not; toggle placement (header vs elsewhere).
- **Decision & justification:** Two explicit states (simpler, avoids matchMedia listener churn, deterministic in tests) but initial value reads `prefers-color-scheme`. Persist in `localStorage` (~2 lines, expected UX, "theme survives reload"). Toggle in header per task requirement ("control at the top").
- **Why Context for theme, not the store:** Context has **no selective subscription** — every consumer of `useTheme()` re-renders whenever the context value changes, regardless of which field they read. This is fine for theme because (a) theme changes rarely (typically once per session), (b) it's a cross-cutting UI concern affecting the whole tree, so re-render cost is unavoidable anyway. Zustand's selective subscriptions shine when state changes frequently and only parts of the UI care — exactly the cart.
- **Why the cart is in the store, not Context:** adding/removing/updating quantity would flip the context value on every action, forcing every consumer of the context to re-render — including unrelated UI. Zustand's `useStore(selector)` lets `ProductCard` subscribe only to its own item's quantity, so updating one product doesn't touch others. TASK.md explicitly notes this distinction.
- **Concepts:** `useMemo` on context value (otherwise new object every parent render); the ONE allowed direct DOM write (`dataset.theme` in `useEffect`) per TASK.md; throwing custom hook outside provider; `aria-label` describing the next action.
- **TODO:** Persistence verification (7), unit tests (8), E2E (9), deploy.

## 2026-12-28 — Cart persistence validation (Feature 7)

- **Did:** Verified `persist` middleware writes `{ byId, allIds }` to `localStorage['cart-storage']` and survives reload. Added `merge` option to `persist` config to validate the persisted shape before applying — rejects non-object `byId` and non-numeric `allIds`, falling back to empty cart.
- **Options considered:** Trust `persist` defaults vs add `merge` guard vs use `migrate` vs `onRehydrateStorage`.
- **Decision & justification:** `persist` defaults already handle invalid JSON (Zustand catches parse errors and returns null). The gap is valid JSON with wrong shape — e.g. `byId: "bad"` or `allIds: 42` — which would crash our selectors. `merge` is the right hook: runs before first render, lets us reject or repair data. `migrate` is for schema versioning (not needed here), `onRehydrateStorage` is post-apply (not for validation). Type-guard uses only `as` casts to already-checked types — no `any`.
- **Concepts:** `merge` / `migrate` / `onRehydrateStorage` roles in Zustand `persist`; how invalid JSON and wrong-shape JSON differ; defensive validation as a testable edge case.
- **TODO:** Unit tests (8), E2E (9), deploy, PR.

## 2026-12-28 — Unit and component tests (Feature 8)

- **Did:** Added `src/test/test-utils.tsx` (`renderWithProviders`, `stubMatchMedia`, `resetAppState`). Replaced starter smoke test with real `App.test.tsx`. Added tests for cart store (`cartStore.test.ts`), theme context (`ThemeContext.test.tsx`), `CartFlyout.test.tsx`, `ThemeToggle.test.tsx`. Added `aria-label` to Add-to-cart button in `App.tsx` for role-based test targeting and screen-reader context.
- **Options considered:** `fireEvent` vs `@testing-library/user-event`; keep starter smoke test and just wrap it vs replace with full coverage; per-file `matchMedia` stubs vs shared helper.
- **Decision & justification:** Shared `test-utils` for `renderWithProviders`/`stubMatchMedia`/`resetAppState` — single source of truth for provider wrapping and localStorage/store reset, avoids copy-paste across files. `fireEvent` avoids extra dependency. Replaced smoke test since it was failing and covered nothing beyond the starter. `vi.stubGlobal('fetch')` + `vi.unstubAllGlobals()` isolates the network mock; every App test has a deterministic fetch state (pending/success/error).
- **Concepts:** Zustand has no built-in `reset` — `setState` with partial preserves actions; `localStorage.clear()` needed because `persist` writes on every state change. jsdom lacks `matchMedia` — required stub for `ThemeProvider`. Role-based locators (`getByRole('alert')`, `name: /add backpack to cart/i`) are resilient to layout changes and reflect accessibility semantics. `useTheme` throws outside provider — verified via `expect(...).toThrow` with `console.error` suppressed.
- **TODO:** E2E Playwright (9), deploy verify, PR description, prepare for mentor Q&A.

## 2026-12-28 — End-to-end tests (Feature 9)

- **Did:** Configured `playwright.config.ts` with `webServer` running `pnpm build && pnpm preview -- --host 127.0.0.1 --port 4173`, `baseURL: http://127.0.0.1:4173`, `reuseExistingServer: !process.env.CI`. Added `e2e/cart.spec.ts` (add to cart, change quantity, persist across reload, remove item) and `e2e/theme.spec.ts` (toggle data-theme, persist across reload). Mocked FakeStore API via `page.route('**/products', route => route.fulfill({ json: products }))`. Removed starter smoke spec.
- **Options considered:** Run against dev server vs production preview; hit real FakeStore API vs mock it; clear localStorage in `beforeEach` vs rely on context isolation.
- **Decision & justification:** Preview build is closer to production (no HMR, no dev transforms); tests that pass against preview are more likely to pass in CI and production. API mocked for determinism and speed — tests must not fail because a third-party API is down or data changed. Context isolation handles localStorage per test automatically; explicit `localStorage.clear()` would break the "persists across reload" assertion because it also fires on `page.reload()`.
- **Concepts:** `webServer` + `baseURL`; `page.route`/`route.fulfill` for network stubbing; role-based locators via `getByRole` with accessible names; `toHaveAttribute` for theme assertion on `<html>`; Playwright's fresh `BrowserContext` per test as the isolation mechanism; `page.evaluate` for reading localStorage when needed.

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

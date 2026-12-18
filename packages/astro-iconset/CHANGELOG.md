# astro-iconset Changelog

## 0.0.7

### Patch

- Accessibility: icons with no `title`, `desc`, `aria-label` or `aria-labelledby` now render with `aria-hidden="true"` in every component. An explicit `aria-hidden` you pass is kept as is.
- Fix: `<Icon />` (Astro) now makes SVG-internal IDs unique, so several copies of an icon that uses gradients, masks or clip paths no longer clash on one page.
- Fix: the Solid `Icon` no longer renders empty after hydration and now updates when its props change.
- Fix: React, Preact and Solid icons use the automatic JSX runtime, removing the "JSX import source cannot be set" warning.
- Vue: `ariaLabel` and `ariaLabelledby` are declared props, so changing them updates `aria-hidden`.

## 0.0.6

### Patch

- Resilient icon loading: missing icon directories and un-optimizable SVGs (e.g. embedded raster images) now warn instead of aborting the build.
- Fix: `?icon` imports resolve through Vite, adding support for path aliases including tsconfig `paths` and `resolve.alias`.
- Fix: deduplicate the "Loaded icons from …" dev log across SSR/client module evaluations.
- New `dataAttr` integration option to rename (`dataAttr: "data-astro-icon"`) or disable (`dataAttr: false`) the `data-icon` attribute. Defaults to `data-icon` (backward compatible).

## 0.0.5

### Patch

- Refactor: icon-resolution logic extracted into a shared `core.ts` — eliminates duplication across all framework components.
- Fix: throws a clear error when neither `name` nor `icon` is provided.

## 0.0.4

### Patch

- Fix: `size` no longer overrides an explicit `width` or `height` — it only fills the axis left unset.
- Fix: failed icon-collection loads now abort the build instead of silently producing an empty icon map.
- Fix: optional chaining on `tryGetHash` prevents a crash on a missing or empty `.astro/icon.d.ts`.
- Framework `Icon` components (React, Preact, Vue, Svelte, Solid) now throw when both `name` and `icon` are provided, and warn in dev when `size` is mixed with `width`/`height`.
- `?icon` imports now set `data-icon="astro-iconset:import"` for a consistent CSS hook.
- Solid: `computed()` is called once per render instead of twice.

## 0.0.3

### Patch

- Fix: exclude framework sub-packages (`react`, `preact`, `solid`, `svelte`, `vue`) from Vite's `optimizeDeps` in the integration hook, preventing the "Could not resolve virtual:astro-iconset" error on dev server startup when framework `Icon` components are used.

## 0.0.2

### Initial release

- `<Icon />` Astro component with automatic SVG inlining and sprite deduplication
- Local SVG support via `src/icons/` (configurable with `iconDir` / `iconDirs`)
- [Iconify](https://iconify.design/) icon-set support via `@iconify-json/*` packages
- `include` option to tree-shake Iconify icons in server output builds
- Automatic SVGO optimisation with configurable `svgoOptions`
- Named local icon sets (`iconDirs`) for multi-prefix workflows
- Framework components for React, Vue, Svelte, Preact, and Solid (`astro-iconset/react`, etc.)
- Full TypeScript support — `Icon` name union auto-generated on `astro dev` / `astro build`
- `title` and `desc` props for accessible labelled icons
- `size`, `width`, and `height` props for responsive scaling
- `is:inline` escape-hatch to bypass sprite deduplication per-instance

## 0.0.1

Placeholder release
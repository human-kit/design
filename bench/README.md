# @human-kit/design performance bench

A reproducible comparison of **@human-kit/design** (Svelte 5, copied in with its CLI over
@human-kit/ui) against three libraries people pick for the same job:

| library | framework | how it was installed |
| --- | --- | --- |
| **hk design** | SvelteKit | `npx sv create` (minimal, TypeScript, Tailwind, adapter-node), then `npx @human-kit/design init` and `add` |
| **shadcn-svelte** | SvelteKit | the same `sv create`, then `npx shadcn-svelte init` (default preset) and `add` |
| **shadcn/ui** | Vite + React 19, SSR | `npx shadcn init -t vite` (Radix base, default preset) and `add` |
| **MUI** | Vite + React 19, SSR | `npm create vite` (react-ts), then `@mui/material` with Emotion SSR as its docs show |

Everything lives in `bench/`, its own pnpm workspace. It is not part of the published package,
the docs build or the repo's lint and format runs.

## Running it

```sh
cd bench
pnpm install
pnpm exec playwright install chromium-headless-shell
node run.mjs --build --label my-run   # regenerate the pages, build the four apps, measure
node lib/report.mjs results/my-run.json > results/my-run.md
node lib/html-report.mjs results/my-run.json   # colored HTML tables, see below
```

The options are documented at the top of `run.mjs`: `--phases`, `--apps`, `--runs`,
`--throttle`, `--headed`. A full run (5 runs, every phase) takes about three hours.

One manual step remains in the hk app: `@human-kit/design add` installs `tw-animate-css` as a
runtime dependency, which breaks the SvelteKit production build. The app here has it in
`devDependencies`, as shadcn-svelte does (fix 3 below).

Servers listen on `127.0.0.1` on a free port and are stopped by PID.

## Method

It follows the hk ui `BENCHMARKS.md` method.

- **Production builds only.** SvelteKit with `adapter-node`. React with a Vite client build plus
  an SSR build behind a small Node server (`server.mjs`) that streams nothing. It renders with
  `renderToString` and injects the manifest's modulepreloads and stylesheets, the same as the
  SvelteKit output.
- **One machine, one browser, one session.** The four servers run side by side and are measured
  in turn, in a headless Chromium 160 from Playwright 1.66.
- **CPU throttled 4x** with CDP (`Emulation.setCPUThrottlingRate`) for load, interactions and
  stress. Server render time is not throttled.
- **5 runs per measurement.** The headline is the best run, because a busy machine only ever
  makes a run slower. Beside it sits the spread, `(worst - best) / best`. When hk and another
  library differ by less than the larger of the two spreads (and never less than 5%), the
  comparison reads **inconclusive**, not a win. Byte sizes have no noise; within 3% they tie.
- **Fresh browser context per run**, so no HTTP cache, no warm JIT for the page.

### What each phase measures

| phase | what | how |
| --- | --- | --- |
| weight | JS and CSS, gzip and brotli, of the baseline page, of a page per component and of the kitchen sink | Bodies taken off the network, compressed per file (gzip 9, brotli 11). |
| | CSS of one page alone | Tailwind ships one stylesheet for the whole app, so the network CSS of a page includes every other page. `lib/tailwind-css.mjs` compiles the app's own CSS entry with the app's own `@tailwindcss/node`, scanning only the files the page imports. Checked against the real builds: within 1% for hk and shadcn/ui. For MUI the CSS is what Emotion inlines in the HTML. |
| server | SSR render time and HTML bytes | 20 warm-up requests, then 20 requests per run on five routes. The time is the app's own `Server-Timing` header (render only, no network). |
| load | FCP, LCP, hydration, TBT, long tasks, JS heap, DOM size | `PerformanceObserver` for paint, LCP and longtask. Hydration runs from a mark before the framework starts to a mark in the root's mount (`onMount` in SvelteKit, `useLayoutEffect` in React). TBT counts the part of each long task over 50 ms after FCP. The heap is read after a forced GC. |
| interact | INP-style latency at 4x | Event Timing (`durationThreshold: 16`) gives input to next paint. A per-frame probe gives input to the first frame that shows the result (list open, tab panel switched, count updated). Input is raw CDP mouse and keyboard at the target's centre, found before the clock starts. |
| stress | 500 Buttons, 200 Inputs, 200 Checkboxes, a 100-row Table, Select and Combobox with 1,000 and 5,000 options | Load metrics on every page. The lists are opened (input to visible), then scrolled 40 px a frame for 90 frames to read frame times. Remount is unmount then mount of the stress content in place, timed to the next paint. |
| axe | axe-core 4.14 violations with default rules | The kitchen sink and the 21 single-component pages. |
| profile | where the main thread went | CDP `Profiler` at 100 µs sampling on the heavy loads and interactions. Every app builds with hidden source maps; `lib/profile.mjs` maps each sample to its original file and buckets it by package: Svelte, SvelteKit, @human-kit/ui, the copied registry components, bits-ui, react-dom, Radix, cmdk, MUI, Emotion, floating-ui and so on. |

## Content and mapping

`scripts/generate.mjs` writes the same pages into every app from `scripts/specs/<library>.mjs`.
Same text, same items (`shared/data.ts`), same page wrapper. Each component is the closest
equivalent the library ships, written the way its docs show it, with its default styling.

| component | hk design | shadcn-svelte | shadcn/ui | MUI |
| --- | --- | --- | --- | --- |
| button | `Button.Root` | `Button` | `Button` | `Button` |
| input | `Input.Root` | `Label` + `Input` | `Label` + `Input` | `TextField` |
| textarea | `Textarea.Root` | `Label` + `Textarea` | `Label` + `Textarea` | `TextField multiline` |
| checkbox | `Checkbox.Root` | `Checkbox` + `Label` | `Checkbox` + `Label` | `FormControlLabel` + `Checkbox` |
| radio-group | `Field` + `RadioGroup` | `RadioGroup` + `Label` | `RadioGroup` + `Label` | `RadioGroup` + `Radio` |
| switch | `Switch.Root` | `Switch` + `Label` | `Switch` + `Label` | `FormControlLabel` + `Switch` |
| slider | `Slider.Root` | `Slider` | `Slider` | `Slider` |
| select | `Select` | `Select` | `Select` | `FormControl` + `Select` + `MenuItem` |
| combobox | `Combobox` | `Popover` + `Command` (the docs' combobox) | `Popover` + `Command` (the docs' combobox) | `Autocomplete` |
| menu | `Menu` | `DropdownMenu` | `DropdownMenu` | `Menu` + `MenuItem` |
| dialog | `Dialog` | `Dialog` | `Dialog` | `Dialog` |
| popover | `Popover` | `Popover` | `Popover` | `Popover` |
| tooltip | `Tooltip` | `Tooltip` | `Tooltip` | `Tooltip` |
| tabs | `Tabs` | `Tabs` | `Tabs` | `Tabs` + `Tab` (panels by hand, as the docs do) |
| accordion | `Accordion` | `Accordion` | `Accordion` | `Accordion` |
| table | `Table` | `Table` | `Table` | `TableContainer` + `Table` |
| badge | `Badge` | `Badge` | `Badge` | `Chip` |
| avatar | `Avatar` | `Avatar` | `Avatar` | `Avatar` |
| alert | `Alert` | `Alert` | `Alert` | `Alert` |
| progress | `Progress` | `Progress` | `Progress` | `LinearProgress` |
| separator | `Separator` | `Separator` | `Separator` | `Divider` |

No component was missing, so nothing is marked n/a. The **20-field form submit and validate**
scenario is **skipped**: shadcn wraps a third-party form library and MUI ships no validation at
all, so there is nothing native to compare.

### Where the libraries really differ

These are not bugs in the bench. They are how each library works by default, and they explain
several results.

- **Virtualization.** None of the four virtualizes a Select or a Combobox by default, so every
  list puts all its options in the DOM when it opens. hk is the only one with a built-in
  opt-in, a `virtualizer` prop on `Combobox` and `Select.Content`; the bench measures defaults,
  so it is off. MUI documents virtualizing `Autocomplete` with react-window, a separate
  package. MUI's Select mounts its `MenuItem`s only on open. Radix Select (shadcn/ui) renders
  its items in a hidden tree from the start, so a 5,000-option Select costs on page load, not
  on open.
- **Filtering.** cmdk (shadcn/ui) and bits-ui's Command (shadcn-svelte) score every item on
  each keystroke and reorder them. hk and MUI filter by a plain text match.
- **Portals.** Every overlay is portalled to `body` in all four.
- **Styling.** hk, shadcn-svelte and shadcn/ui are Tailwind: one static stylesheet. MUI is
  Emotion CSS-in-JS: the server inlines the styles a page used, and the client builds styles at
  run time.
- **Fonts.** Each keeps its default: Geist for hk and shadcn/ui, Inter for shadcn-svelte, Roboto
  for MUI. All four load one woff2 on these pages.
- **Tooltip delay.** The default open delay is 600 ms for hk, 0 for shadcn (as its installer
  writes the provider), 100 ms for MUI. The tooltip result is printed with the delay, and the
  verdict takes the delay out.
- **The shadcn/ui Vite template's `ThemeProvider`** (a dark-mode toggle) was dropped so the
  React root holds the same as the others.

## Results

Run of 2026-12-11 on an AMD Ryzen 5 2600 (6 cores, 12 threads), Windows 11, Node 25.2,
Chromium 160 headless, 5 runs, 4x CPU throttle. Full tables, with the per-component marginal
weights, the load metrics of every page and the CPU profile of every scenario:
[`results/2026-12-11.md`](results/2026-12-11.md) (raw: `results/2026-12-11.json`). The
virtualized extras: [`results/2026-12-11-hk-virtualizer.md`](results/2026-12-11-hk-virtualizer.md).

Colored HTML tables, in the look of the hk ui benchmark tables (`lib/html-report.mjs`, same
verdict rule, inconclusive cells in amber):

- `results/2026-12-11-hk-design-vs-best.html`: hk design against the best of the other three
  on every row and metric.
- `results/2026-12-11-side-by-side.html`: the four libraries per metric, the clear winner of
  each row in green.
- One page per area with both views: `results/2026-12-11-weight.html`, `-server.html`,
  `-first-load.html`, `-interactions.html`, `-stress.html`, `-accessibility.html`.

### Versions

| | packages |
| --- | --- |
| hk design | @human-kit/design CLI 0.4.2, @human-kit/ui 1.14.0, svelte 5.60.2, @sveltejs/kit 3.5.2 |
| shadcn-svelte | shadcn-svelte 1.8.2, bits-ui 2.24.0, svelte 5.60.2, @sveltejs/kit 3.5.2 |
| shadcn/ui | shadcn 4.24.1 (radix-nova), radix-ui 1.8.4, cmdk 1.1.1, react 19.3.1 |
| MUI | @mui/material 9.6.0, @emotion/react 11.14.0, react 19.3.1 |

All four on Tailwind 4.3.5 (MUI aside) and Vite 8.4.2.

### Read this first: the machine was noisy

The run shared the machine with work that was not the bench's and that the bench must not stop:
a Vite dev server of another project that had been spinning a core since 6 December, a second
Vite dev server, an emulator (qemu) and Windows Defender scanning. The spreads show it: many load
timings vary by 100% or more between the best and the worst run. By the method's own rule most
load comparisons are therefore **inconclusive**, and the verdict says so. Where a result is
inconclusive the verdict table still says which way the medians lean, but that is a hint, not a
result. The large effects below (5x and more, on best and median alike) hold regardless.

Byte sizes, SSR HTML sizes, DOM counts, axe counts and the CPU-profile attribution are not
affected by the noise.

Timings are `best · median` in ms.

### Weight (brotli)

| | hk design | shadcn-svelte | shadcn/ui | MUI |
| --- | ---: | ---: | ---: | ---: |
| baseline JS | 38.3 kB | 38.0 kB | 59.6 kB | 86.4 kB |
| baseline CSS | 16.0 kB | 10.9 kB | 10.3 kB | 20.2 kB |
| kitchen sink JS | 192.7 kB | 155.6 kB | 145.6 kB | 189.6 kB |
| kitchen sink CSS | 16.2 kB | 11.0 kB | 10.3 kB | 25.8 kB (20.0 fonts + 5.8 in HTML) |
| **kitchen sink JS + CSS** | **208.5 kB** | **165.6 kB** | **155.8 kB** | **215.3 kB** |
| Table, marginal JS | 51.7 kB | 10.4 kB | 9.9 kB | 5.4 kB |
| Select, marginal JS | 60.2 kB | 47.9 kB | 44.6 kB | 39.5 kB |
| Button, marginal JS | 22.1 kB | 21.2 kB | 11.8 kB | 11.6 kB |

### Server and first load

| | hk design | shadcn-svelte | shadcn/ui | MUI |
| --- | ---: | ---: | ---: | ---: |
| SSR render, kitchen sink | 10.0 · 11 | 12 · 13 | 5.3 · 5.4 | 20 · 24 |
| SSR render, 100-row table | 21 · 22 | 2.2 · 2.3 | 1.2 · 1.3 | 11 · 11 |
| SSR render, 500 buttons | 27 · 30 | 5.7 · 6.6 | 3.1 · 3.4 | 59 · 72 |
| SSR HTML, 500 buttons (raw) | 610 kB | 439 kB | 422 kB | 89 kB |
| FCP, kitchen sink | 560 · 772 | 540 · 632 | 276 · 700 | 252 · 544 |
| hydrated at, kitchen sink | 1616 · 2287 | 1462 · 2197 | 428 · 1800 | 734 · 1926 |
| TBT, kitchen sink | 763 · 1254 | 569 · 1152 | 94 · 679 | 217 · 798 |
| hydrated at, 100-row table | **3035 · 5331** | 467 · 951 | 365 · 556 | 636 · 782 |
| TBT, 100-row table | **1797 · 4459** | 100 · 283 | 1 · 27 | 160 · 194 |
| TBT, 1,000-option Select page | 125 · 254 | 77 · 186 | **1752 · 2307** | 308 · 452 |
| JS heap, 5,000-option Select page | 3.4 MB | 3.0 MB | **72.4 MB** | 7.6 MB |
| DOM elements, 500 buttons | 1038 | 530 | 519 | 531 |

### Interactions (input to the frame that shows the result, 4x CPU)

| | hk design | shadcn-svelte | shadcn/ui | MUI |
| --- | ---: | ---: | ---: | ---: |
| open Select | 271 · 341 | 328 · 404 | 221 · 221 | 139 · 318 |
| open Menu | 242 · 296 | 210 · 396 | 269 · 282 | 164 · 322 |
| open Dialog | 366 · 381 | 125 · 329 | 218 · 252 | 246 · 284 |
| open Popover | 251 · 348 | 220 · 300 | 149 · 225 | 65 · 264 |
| open Tooltip (minus its default delay) | 102 · 137 (+600) | 245 · 283 | 153 · 219 | 116 · 149 (+100) |
| switch tab | 36 · 107 | 50 · 59 | 97 · 109 | 92 · 177 |
| toggle 1 of 200 checkboxes | 128 · 136 | 45 · 103 | 191 · 243 | 554 · 610 |
| type in a 1,000-option Combobox (worst key) | 350 · 466 | **7667 · 12411** | 496 · 657 | 93 · 141 |

### Stress

| | hk design | shadcn-svelte | shadcn/ui | MUI |
| --- | ---: | ---: | ---: | ---: |
| open 1,000-option Select | 2632 · 3902 | 3062 · 3519 | 2468 · 3277 | 1558 · 2768 |
| open 5,000-option Select | 10311 · 12643 | 8938 · 11431 | 10105 · 14482 | 9549 · 10014 |
| scroll 5,000-option Select, frame p95 | **33 · 33** | 150 · 183 | 133 · 133 | 150 · 150 |
| open 1,000-option Combobox | 2440 · 3695 | 5387 · 10755 | 3164 · 3451 | **362 · 598** |
| open 5,000-option Combobox | 13649 · 16152 | **116577 · 135598** | 12870 · 14716 | **956 · 1386** |
| scroll 5,000-option Combobox, frame p95 | 33 · 50 | 117 · 200 | 233 · 250 | 17 · 17 |
| remount 500 buttons | 730 · 759 | 328 · 512 | 158 · 249 | 344 · 576 |
| remount 200 checkboxes | 498 · 765 | 895 · 1013 | 377 · 470 | 472 · 598 |
| remount 100-row table | **3909 · 4617** | 243 · 352 | 48 · 153 | 59 · 278 |
| remount 1,000-option Select | 19 · 33 | 13 · 26 | **1238 · 2585** | 44 · 61 |

Every list puts all its options in the DOM (1,000 or 5,000), so these are like for like. hk's
opt-in `virtualizer`, measured on its own and outside the comparison, opens the same 5,000-option
lists in **367 · 466** (Select) and **380 · 417** (Combobox) with 27 rows in the DOM: about 30x
faster than any of the four defaults.

### Accessibility (axe-core 4.14, default rules)

| | hk design | shadcn-svelte | shadcn/ui | MUI |
| --- | ---: | ---: | ---: | ---: |
| kitchen sink, rules / nodes | **1 / 1** | 4 / 8 | 4 / 8 | 2 / 6 |
| 21 component pages, rules / nodes | **1 / 1** | 5 / 8 | 5 / 8 | 3 / 6 |

The one hk hit, `heading-order`, comes from the bench's page: the Accordion renders its headers
as `h3` under the page's `h1`, with no `h2` between. Every library has the same hit. Beyond it:

- shadcn-svelte and shadcn/ui: `color-contrast` on the destructive Badge and the Avatar
  fallbacks (5 nodes); `button-name` on the docs' combobox trigger, a `button` with
  `role="combobox"`, which does not take its name from its text; `aria-input-field-name` on the
  Slider thumb, which does not receive the label given to the Slider.
- MUI: `color-contrast` on the default Chip and Avatars (5 nodes).

## Verdict

The verdict table at the end of [`results/2026-12-11.md`](results/2026-12-11.md) compares hk
with each library on 57 metrics. Counted strictly (a gap inside the noise is not a result):

| | vs shadcn-svelte | vs shadcn/ui | vs MUI |
| --- | ---: | ---: | ---: |
| wins | 5 | 6 | 9 |
| losses | 8 | 13 | 7 |
| ties or inconclusive | 44 | 38 | 41 |

**Where hk wins**

- **Accessibility.** One axe rule on one node, and that one is the bench's page, not hk. The
  others ship contrast failures in their default theme, and the shadcns an unnamed combobox
  trigger and an unlabelled slider thumb.
- **Scrolling long lists.** A 5,000-option list scrolls at 33 ms p95 frames against 117 to 233
  ms for the shadcns and 150 ms for MUI's Select. Only MUI's Autocomplete is smoother (17 ms).
- **Typing in a long Combobox.** 22x faster than shadcn-svelte (bits-ui's Command rescoring
  and re-rendering 1,000 items per key), on par with shadcn/ui.
- **Opening a long Combobox vs shadcn-svelte** (2.2x at 1,000, 8.5x at 5,000).
- **Pages with a long Select vs shadcn/ui.** Radix renders the closed Select's items, so the
  shadcn/ui page blocks for 1.7 s (1,000 options) to 5 s (5,000) on load, holds 72 MB of heap
  and takes 1.2 to 5.6 s to remount. hk does none of it.
- **Toggling a checkbox among 200** (1.5x vs shadcn/ui, 4.3x vs MUI) and **inputs remount**.
- **Baseline weight** vs shadcn/ui (1.3x lighter) and MUI (2x).
- With the opt-in **virtualizer**, opening 5,000-option lists is about 30x faster than any
  default here.

**Where hk loses**

- **The 100-row Table, by far the largest loss.** Hydration 3 to 5 s, TBT 1.8 to 4.5 s,
  remount 3.9 s: 16x to 80x behind the others. SSR is 2x (MUI) to 17x slower too.
- **Weight of the full kit.** The kitchen sink is 26% heavier than shadcn-svelte and 34%
  heavier than shadcn/ui (MUI is 3% heavier than hk). The Table alone adds 52 kB, five times
  the others. CSS is 16 kB against 10 to 11 kB.
- **SSR of large pages.** 500 buttons render in 27 ms against 3 to 6 ms (MUI is slower at 59),
  with 610 kB of HTML and twice the DOM elements of the others.
- **Remount of 500 buttons**, 2.2x to 4.6x slower.
- **Opening a Dialog or a Popover** is 1.7x slower than shadcn/ui.
- **Opening a long Combobox vs MUI**: 6.8x (1,000) to 14x (5,000). MUI's Autocomplete rows are
  bare `li`s with no per-row state.

**Ties.** Opening Select and Menu, switching tabs, and first load of most pages land inside the
noise on this run. The medians lean slightly against hk on FCP and hydration of the heavier
pages (1.1x to 1.5x), which matches the extra weight and DOM, but this run cannot call it.

### Where the losses come from (CPU profiles)

Attribution is self time by package, from source-mapped CPU profiles at 4x.

| loss | where the time goes | cause | layer |
| --- | --- | --- | --- |
| Table hydration and remount | 72 to 74% in Svelte's reactivity runtime (`mark`, `push_teardown_context`, `flush_queued_effects`, `schedule_possible_effect_self_invalidation`, `update_derived`), 4 to 5% in @human-kit/ui itself | Every row and cell registers itself in the table context, and the context bumps a shared `layoutEpoch` on registration. Each row and cell derives its aria index, focus and selection state from table-wide state (`getRowAriaIndex` runs `indexOf` over the ordered rows), so every registration invalidates every row: quadratic work for 100 rows of 4 cells. Svelte is doing what it is asked; the design of the table context is the cause. | **@human-kit/ui** (Table) |
| Table SSR and weight | 52 kB of JS, 175 kB of HTML | The registry's `Table` is the full interactive grid of @human-kit/ui (selection, keyboard navigation, column resizing) even for a static table. The others ship a styled `<table>`. | **registry** (which part it maps to) |
| Button SSR, DOM and remount | `(program)` (DOM work) dominates; `tailwind-variants` 4%; `syncRest` | Every button renders a wrapper `span` plus comment anchors for its optional icons, and carries a ~1 kB class string (touch and focus variants). Twice the elements and 40% more HTML than shadcn. | **registry** (Button markup and classes) |
| Opening long lists | `floating-ui` 15 to 26% (`getCssDimensions` 4.4 s and `isOverflowElement` 1.1 s on the 5,000-option Select), `getBoundingClientRect` 7%, Svelte props `ownKeys` 1.2 s | Positioning reads computed style and layout after the rows are inserted, so each read forces a layout of thousands of rows, and it runs more than once per open (`applyListboxViewportConstraint` in the combobox popover). Each item also spreads rest props, which costs `ownKeys` per row. | **@human-kit/ui** (popover positioning, item props) |
| Opening a Dialog | `scroll-lock.lock` 45 ms, `tailwind-merge` 7% (building its config on first use) | The scroll lock measures the page, and the first `cn()` call builds tailwind-merge's config inside the interaction. | **@human-kit/ui** (scroll lock), **registry** (`cn` on open) |
| Weight in general | n/a | `tw-animate-css` imported whole, 11 Geist `@font-face` blocks and the full token theme (16 kB CSS vs 10 to 11); `tailwind-merge` and `tailwind-variants` both in the bundle. | **registry** (theme, utils) |

None of the losses traces back to Svelte being slow: shadcn-svelte runs on the same Svelte and
is fast where hk is slow (the table), and slow where hk is fast (cmdk-style filtering).

## Fix list

Not applied here: this bench only measures. Ordered by impact.

| # | fix | where | estimated impact |
| --- | --- | --- | --- |
| 1 | Make Table registration linear: register rows and cells in one batch per mount, build a `token -> index` map once per layout change instead of `indexOf` per row, and do not bump `layoutEpoch` on every registration. Let rows read only their own slice of table state. | @human-kit/ui Table context | Table-100 hydration from ~3 s to under 0.5 s, remount from 3.9 s to ~0.1 to 0.3 s (10x or more). The largest loss disappears. |
| 2 | Ship a plain styled table (`<table>` with the kit's classes) as the registry `Table`, and keep the interactive grid as a separate item (`data-table` or similar). | registry | -40 to 45 kB brotli on any page with a simple table; SSR of table pages ~10x faster; HTML -60%. |
| 3 | The CLI installs `tw-animate-css` (and the fontsource packages) as runtime `dependencies`. A fresh `sv create` + `@human-kit/design init` + `add` then **fails `vite build`** with adapter-node (`"." is not exported under the conditions ["node", ...]`). Install CSS-only packages with `-D`, or mark them as dev dependencies in the registry items. | CLI (`packages/cli/src/install.ts`) and registry metadata | Correctness: the default install builds. Found while setting up this bench; the hk app here moves the package to `devDependencies` by hand. |
| 4 | Position overlays once, before or without forcing layout of the rows: measure the trigger and the viewport, set `max-height`, then insert the rows. Drop the second pass of `applyListboxViewportConstraint`. | @human-kit/ui popover / combobox / select | Opening 1,000 to 5,000-option lists 20 to 30% faster (floating-ui alone is 15 to 26% of the time). |
| 5 | Turn the `virtualizer` on by default above a threshold (for example 200 items when `items` is given), or make the docs lead with it for long lists. | registry Select and Combobox | Opening 5,000 options: ~10 to 14 s down to ~0.4 s at 4x (measured, about 30x). |
| 6 | Avoid rest-prop spreading on list items (`Select.Item`, `Combobox.Item`): pass the known props, so Svelte does not enumerate the props proxy per row. | registry items / @human-kit/ui `rest-props` | ~1 s less on opening 5,000 options; 5 to 10% on lists generally. |
| 7 | Slimmer Button markup: render the wrapper `span` and icon anchors only when there is an icon, and move the touch and focus variants into shared classes in the theme instead of per-button utilities. | registry Button | Half the DOM for buttons (1,038 to ~520 elements for 500), ~30% less HTML, SSR and remount of button-heavy pages ~2x faster. |
| 8 | Trim the base CSS: import only the `tw-animate-css` keyframes the kit uses, load Geist's latin subset by default. | registry theme | Baseline CSS from 16 kB toward 11 kB brotli. |
| 9 | Warm `tailwind-merge` before the first interaction (or drop it where `tailwind-variants` already merges) and measure the scroll lock without a forced layout. | registry `cn`, @human-kit/ui scroll lock | Opening a Dialog ~1.5x faster on first open. |

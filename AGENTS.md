# Agent instructions

## Benchmarks

`bench/README.md` gives the rules. In short:

- A new folder in `registry/src/ui` needs its spec in `bench/specs`, or a waiver with its reason in
  `bench/specs/waivers.json`. `pnpm run lint` fails without it. A waiver is not a way around the
  benchmark of a component that has a UI.
- **Do not add an entry to `bench/accepted.json`, and do not write `bench/budgets.json`.** Only the
  owner of the project accepts a regression or sets a budget. Report the regression and its size.
- A failed `Bench` or `Release benchmark` job means that a change makes a component worse. Make it
  lighter or faster, or tell the owner why it cannot be.
- Do not publish against the benchmark: `bench_override_reason` is the owner's.
- `bench/core` is a copy of the folder of the same name in human-kit/ui. Do not edit it here.
- Servers of the bench listen on `127.0.0.1` only.

## Changesets and releases

- A change to `packages/cli/src/**` needs a changeset (`pnpm exec changeset`). CI checks it.
- A merge to `main` deploys the site, and with it the components that the CLI downloads.
- A merge to `main` also starts `.github/workflows/release.yml`. Do not publish to npm by hand.

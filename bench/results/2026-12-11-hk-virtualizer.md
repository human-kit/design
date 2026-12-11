# Results: 2026-12-11-hk-virtualizer

2026-12-11T21:43:49.794Z, AMD Ryzen 5 2600 Six-Core Processor             (12 threads), win32, Node v25.2.1, chromium 160.0.8195.19. 5 runs per measurement, CPU throttle 4x.

## Versions

- hk design: @human-kit/ui 1.14.0, svelte 5.60.2, @sveltejs/kit 3.5.2, tailwindcss 4.3.5, vite 8.4.2, @human-kit/design (CLI) 0.4.2

## Stress

### Long lists: open and scroll (ms, best · median ±spread, 4x CPU)

| scenario | hk design |
| --- | ---: |
| select-1000 open, INP | 2712 · 3616 ±72% |
| select-1000 open, visible | 2713 · 3622 ±72% |
| select-1000 scroll frame p95 | 17 · 17 ±1% |
| select-1000 options in DOM | 1000 |
| select-5000 open, INP | 14592 · 20680 ±63% |
| select-5000 open, visible | 14588 · 20693 ±63% |
| select-5000 scroll frame p95 | 33 · 50 ±100% |
| select-5000 options in DOM | 5000 |
| combobox-1000 open, INP | 4304 · 4528 ±19% |
| combobox-1000 open, visible | 4360 · 4587 ±19% |
| combobox-1000 scroll frame p95 | 17 · 17 ±1% |
| combobox-1000 options in DOM | 1000 |
| combobox-5000 open, INP | 11280 · 18104 ±92% |
| combobox-5000 open, visible | 11418 · 18258 ±91% |
| combobox-5000 scroll frame p95 | 33 · 33 ±50% |
| combobox-5000 options in DOM | 5000 |
| select-5000-virtual open, INP | 368 · 464 ±39% |
| select-5000-virtual open, visible | 367 · 466 ±41% |
| select-5000-virtual scroll frame p95 | 33 · 33 ±0% |
| select-5000-virtual options in DOM | 27 |
| combobox-5000-virtual open, INP | 360 · 408 ±36% |
| combobox-5000-virtual open, visible | 380 · 417 ±36% |
| combobox-5000-virtual scroll frame p95 | 33 · 33 ±50% |
| combobox-5000-virtual options in DOM | 27 |

### Remount: unmount then mount the stress content in place (ms to next paint, best · median ±spread, 4x CPU)

| scenario | hk design |
| --- | ---: |
| buttons-500 mount | 747 · 996 ±41% |
| buttons-500 unmount | 64 · 66 ±30% |
| inputs-200 mount | 372 · 466 ±53% |
| inputs-200 unmount | 36 · 40 ±36% |
| select-1000 mount | 31 · 57 ±109% |
| select-1000 unmount | 3.0 · 10 ±830% |
| select-5000 mount | 53 · 60 ±47% |
| select-5000 unmount | 7.0 · 17 ±236% |
| combobox-1000 mount | 8.4 · 27 ±523% |
| combobox-1000 unmount | 16 · 16 ±50% |
| combobox-5000 mount | 27 · 44 ±96% |
| combobox-5000 unmount | 5.0 · 15 ±446% |
| checkbox-200 mount | 470 · 856 ±98% |
| checkbox-200 unmount | 36 · 60 ±75% |
| table-100 mount | 4176 · 4885 ±52% |
| table-100 unmount | 45 · 116 ±232% |

## Verdict

hk design against each library, lower is better. A gap inside the larger spread of the two (at least 5%) is inconclusive; bytes within 3% tie. Tooltip delays are taken out before comparing.

| metric | vs shadcn-svelte | vs shadcn/ui | vs MUI |
| --- | ---: | ---: | ---: |
| select-1000 open (input to visible) | n/a | n/a | n/a |
| select-5000 open (input to visible) | n/a | n/a | n/a |
| combobox-1000 open (input to visible) | n/a | n/a | n/a |
| combobox-5000 open (input to visible) | n/a | n/a | n/a |
| buttons-500 remount | n/a | n/a | n/a |
| inputs-200 remount | n/a | n/a | n/a |
| select-1000 remount | n/a | n/a | n/a |
| select-5000 remount | n/a | n/a | n/a |
| combobox-1000 remount | n/a | n/a | n/a |
| combobox-5000 remount | n/a | n/a | n/a |
| checkbox-200 remount | n/a | n/a | n/a |
| table-100 remount | n/a | n/a | n/a |

| tally | vs shadcn-svelte | vs shadcn/ui | vs MUI |
| --- | ---: | ---: | ---: |
|  | 0 wins, 0 losses, 0 ties or inconclusive | 0 wins, 0 losses, 0 ties or inconclusive | 0 wins, 0 losses, 0 ties or inconclusive |

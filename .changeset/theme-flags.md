---
'@human-kit/design': minor
---

Theme flags: three opt-in switches the whole kit follows, in CSS alone. Put them on `<html>`, or on any element for what it holds:

- `data-shape="pill"`: buttons, fields, toggles, segmented and toggle groups, badges, kbd, the select trigger, the search and the number field are fully round, and what sits inside them (addon buttons, steppers, a field's segments, a rail's chip) is a pill too. Panels, cards and dialogs grow their corner to half a row and its room (16px, 22px on touch), so a one-line row in a menu or a list is a pill, concentric with its panel. What is taller than one line (a text area, a vertical toggle group, a rail stood on end, a kanban card, a row of two lines) stops at that same corner instead of turning into a stadium. Joined groups keep their flat seams.
- `data-corners="squircle"`: every rounded box takes `corner-shape: superellipse(1.7)`, each radius scaled by `--corner-scale` (1.52) so the corner cuts as deep as the round one it replaces. Nested corners stay concentric with inner = outer − scale × inset. A pill stays a true pill. Browsers without `corner-shape` keep round corners.
- `data-material="glass"`: menus, popovers, select, combobox and picker lists, dialogs, drawers, tooltips, toasts and the command palette turn to frosted glass: the surface keeps its own tone and 68% of its fill (78% in dark), what is behind it is saturated and blurred by 8px, and a line of light runs along the rim (`--glass-rim`). Over a plain white page the pane is white; over content the backdrop comes through. The muted words are a step stronger on it, so text keeps 4.5:1 over any backdrop (the subtle marks 3:1), and separators become tints of ink. Only the open floating surface blurs; a surface opened over another one, and a toast stacked behind the front one, stay solid. It falls back to the solid surface without `backdrop-filter`, under `prefers-reduced-transparency` and in forced colours.

Each flag can hold on one density only, with the kit's touch rule: `data-shape="touch:pill"`, `desktop:pill`. `default` takes a flag back out on a subtree. The same switches can be set in CSS: `:root { --pill-on-touch: 1; --pill-on-desktop: 1; }`.

The density tokens `--control-radius`, `--control-radius-sm`, `--panel-radius` and `--row-radius` are now derived by the theme from `--control-corner`, `--control-corner-sm` and `--panel-corner`: a project that overrode one of the four should set the `-corner` one instead. Run `add theme` and re-add the parts to bring the flags in.

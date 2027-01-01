---
'@human-kit/design': minor
---

A new look: a control has no outline; its fill, a light on its edge and a soft shadow draw it. Update `theme.css` and run `add` again for the components you use.

- Every field takes the same words as the buttons: `outline` (new: a white box with a hairline, a step under the outline button), `filled` (a flat grey, the look of a field that says none), `ghost` and `underline`. `default` stays valid and means `filled`, so no code changes. `Autocomplete.Input` takes `variant` too.
- Outline buttons are white boxes that stand off the page, with ink text. Filled buttons are a flat grey, deeper than a field. The primary button has no edge: a slight gradient, a light along its top and a neutral fall.
- Height decides the shadow, on one scale of ambient light: a resting box casts almost nothing, a control a small soft fall, what opens over the page a wide faint one, a dialog the widest. The edge is a hairline, half a pixel on a fine screen. In the dark, height is a lighter fill and a line of light along the top.
- The canvas is a step greyer, so a white card stands out on it with no line. Controls and panels have corners 1px rounder.
- Menus, popovers and lists open from their trigger on a short spring. A `Select` shows the double chevron, which does not turn, and with `look="button"` or `look="inline"` its `outline`, `filled` and `ghost` looks are the button of that name.
- A press darkens at once and sinks a little deeper. The check of a chosen row is in the primary colour.
- `prefers-contrast: more` draws a line round every control and field.
- Glass, squircle corners and pill shape stay opt-in theme flags, off by default. Glass is a lighter blur over white.

Names of props and variants, control heights, type sizes, the primary colour and the focus ring do not change. If you changed `--control-edge`, `--control-fall`, `--elevation-*`, `--fall` or `--canvas` in your own CSS, check them against the new theme.

---
'@human-kit/design': patch
---

Opening or closing an overlay, and anything else that restyles a whole page, costs the browser less: the kit no longer has a long list of CSS rules that the browser tries on every element. Nothing looks or behaves differently.

**Update `theme.css` together with the components** (Accordion, Dialog and Drawer footers, Tabs, Toggle Group, Toaster, Kanban, Sortable). The line between the Accordion's rows now comes from the theme, so a new Accordion with an old `theme.css` has no lines.

- Global rules in `theme.css` are written so the browser can skip them.
- The Accordion draws its rows' lines from `theme.css`, in place of `divide-y divide-line` on its root. `divide-*` utilities on the root still override it.
- A dialog's or drawer's footer styles its buttons with no specificity, so a class of your own on a button now always wins.

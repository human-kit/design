---
'@human-kit/design': patch
---

Corners under the `data-shape="pill"` and `data-corners="squircle"` flags.

- With both, the Table's card takes the squircle again in place of a very large round corner, and Kanban's cards and empty column take it too: a box of several lines is no pill. The theme has a `--box-radius` for them.
- Under pill, the Command Palette's rows, the Toaster's close button, the ghost Accordion and Collapsible rows, the Rating's stars, the Breadcrumbs' button, a line tab and a Dropzone's file row are round as the rest of the kit.
- On touch, the Command Palette's rows, the toast's close button and the ghost Accordion and Collapsible rows take a 9px corner, as other rows and controls there, in place of 8px.
- A project's own class counts as a control or a row only when it reads `--control-radius`, `--row-radius` or `--pill-radius` as a radius, not when it copies one into another variable.

Update `theme.css` together with Kanban.

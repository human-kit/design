---
'@human-kit/design': minor
---

`Menu.Content` and `Popover.Content` take `flush`: no padding on the panel (and no gap on a popover), for content that brings its own inset, such as an `Autocomplete.Root`. A searchable submenu, a menu panel holding an Autocomplete, drew 4px from the panel and 4px more from the Autocomplete; with `flush` the search and the rows sit one inset from the edge. The Menu docs add a "Searchable submenu" example. Its focus on open and its close on a pick come from `@human-kit/ui` 1.16.0, which the components now require: `add` warns when a project has an older one.

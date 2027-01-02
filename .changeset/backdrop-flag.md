---
'@human-kit/design': minor
---

What is behind a dialog, a sheet, the command palette and a held preview card is now one backdrop: a
plain dim, or frosted with the new theme flag `data-backdrop="blur"`. A `backdrop` prop says
otherwise for one of them. The default is the dim: Dialog and Preview Card no longer blur unless the
flag or the prop asks, and a drawer's curtain is as dark as a dialog's.

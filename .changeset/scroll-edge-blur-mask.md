---
'@human-kit/design': minor
---

Scroll Edge: `show="always"` draws the effect where nothing scrolls, as over a canvas. With the squircle corners the blur no longer ends in a hard line or goes missing. On touch it takes three panes instead of six. On Android phones where Chrome ignored its masks, the blur grows evenly instead of ending in a hard line. Update `theme.css` together with the component

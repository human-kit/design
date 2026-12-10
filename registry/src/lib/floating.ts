/**
 * The size caps of a floating panel: a menu, a popover, a tooltip.
 *
 * The positioning of `@human-kit/ui` writes the room left to the viewport's edge on the panel as
 * an inline `max-width` and `max-height`, and as `--available-width` and `--available-height`.
 * An inline style beats any class, thus a panel's own cap (`max-w-80`) was lost and a long row
 * stretched it up to the viewport. A panel gives its cap as `--panel-max-width` (and
 * `--panel-max-height`); these classes take the smaller of the cap and the room, marked
 * `!important` so they beat the inline style. Without a cap the panel keeps the room alone, as
 * before. To change a panel's cap, set the variable, not a `max-w-*` class:
 * `class="[--panel-max-width:24rem]"`.
 */
export const floatingPanel =
	'max-w-[min(var(--panel-max-width,100vw),var(--available-width,100vw))]! max-h-[min(var(--panel-max-height,100dvh),var(--available-height,100dvh))]!';

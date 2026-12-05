/**
 * The sizes of a control with a box: the button, the toggle and the toggles of a group. Their
 * heights are the fields' (24, 26, 30), so a control and the field beside it line up. A change
 * here reaches every one of them.
 *
 * An icon alone takes a square of the same height: `icon-sm`, `icon` and `icon-lg` match `sm`,
 * the default and `lg`. They are sizes and not a prop of their own, since the square is the size:
 * its width is no longer the label's.
 */
export const controlSize = {
	sm: 'h-6 px-1.5 text-small [&_svg]:size-3.5',
	default: 'h-6.5 px-2 text-small',
	// As tall as a large field, for the one action of a form or a page that stands alone.
	lg: 'h-7.5 px-3 text-body',
	'icon-sm': 'size-6 [&_svg]:size-3.5',
	icon: 'size-6.5',
	'icon-lg': 'size-7.5'
} as const;

export type ControlSize = keyof typeof controlSize;

/** The sizes by name, in order: for a part that lists them, as its docs do. */
export const controlSizes = Object.keys(controlSize) as ControlSize[];

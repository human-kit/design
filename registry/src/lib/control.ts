import { density } from '@registry/lib/density';

/**
 * The sizes of a control with a box: the button, the toggle and the toggles of a group. Their
 * heights are the fields' (24, 26, 30; 36, 40, 44 on a touch device), read from the theme's
 * density, so a control and the field beside it line up. A change here reaches every one of them.
 *
 * On a touch device the side room grows with the height, so the label keeps as much room at its
 * sides as over and under it.
 *
 * An icon alone takes a square of the same height: `icon-sm`, `icon` and `icon-lg` match `sm`,
 * the default and `lg`. They are sizes and not a prop of their own, since the square is the size:
 * its width is no longer the label's.
 */
export const controlSize = {
	sm: `${density.control.sm} px-1.5 text-small [&_svg]:size-3.5 touch:px-2.5`,
	default: `${density.control.default} px-2 text-small touch:px-3`,
	// As tall as a large field, for the one action of a form or a page that stands alone.
	lg: `${density.control.lg} px-3 text-body`,
	'icon-sm': `${density.square.sm} [&_svg]:size-3.5`,
	icon: density.square.default,
	'icon-lg': density.square.lg
} as const;

export type ControlSize = keyof typeof controlSize;

/** The sizes by name, in order: for a part that lists them, as its docs do. */
export const controlSizes = Object.keys(controlSize) as ControlSize[];

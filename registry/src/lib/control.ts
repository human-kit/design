import { density } from '@registry/lib/density';

/**
 * The sizes of a control with a box: the button, the toggle and the toggles of a group. Their
 * heights are the fields' (24, 26, 30; 32, 36, 40 on a touch device), read from the theme's
 * density, so a control and the field beside it line up. A change here reaches every one of them.
 *
 * On a touch device the whole control grows in proportion, not only its height: its label, its
 * icon, its side room, its gap and its corner, all read from the theme's density. An icon alone
 * fills about half of its square on both.
 *
 * An icon alone takes a square of the same height: `icon-sm`, `icon` and `icon-lg` match `sm`,
 * the default and `lg`. They are sizes and not a prop of their own, since the square is the size:
 * its width is no longer the label's.
 */
export const controlSize = {
	sm: `${density.control.sm} ${density.px.sm} ${density.text.controlSm} ${density.icons.sm} ${density.iconPx.sm}`,
	default: `${density.control.default} ${density.px.default} ${density.text.control} ${density.iconPx.default}`,
	// As tall as a large field, for the one action of a form or a page that stands alone.
	lg: `${density.control.lg} ${density.px.lg} ${density.text.controlLg} ${density.iconPx.lg}`,
	'icon-sm': `${density.square.sm} ${density.icons.sm}`,
	icon: density.square.default,
	'icon-lg': density.square.lg
} as const;

export type ControlSize = keyof typeof controlSize;

/** The sizes by name, in order: for a part that lists them, as its docs do. */
export const controlSizes = Object.keys(controlSize) as ControlSize[];

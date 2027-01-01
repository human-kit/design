import '@registry/lib/press';
import { density } from '@registry/lib/density';

/**
 * How deep a press goes, by size: the theme's tokens, read by its `press` utility. The default
 * size needs none, the utility falls back to `--press-scale`.
 */
export const press = {
	sm: '[--press:var(--press-scale-sm)]',
	lg: '[--press:var(--press-scale-lg)]',
	icon: '[--press:var(--press-scale-icon)]',
	// No press: for what is not a box of its own (a link of text) or shares its edges with its
	// neighbours (a joined group), where a shrinking part pulls away from the shared seams.
	none: '[--press:none]'
} as const;

/**
 * The sizes of a control with a box: the button, the toggle and the toggles of a group. Their
 * heights are the fields' (24, 26, 30; 28, 32, 36 on a touch device), read from the theme's
 * density, so a control and the field beside it line up. A change here reaches every one of them.
 *
 * On a touch device the whole control grows in proportion, not only its height: its label, its
 * icon, its side room, its gap and its corner, all read from the theme's density. An icon alone
 * fills about half of its square on both.
 *
 * An icon alone takes a square of the same height: `icon-sm`, `icon` and `icon-lg` match `sm`,
 * the default and `lg`. They are sizes and not a prop of their own, since the square is the size:
 * its width is no longer the label's.
 *
 * Each size also says how deep the press goes (`--press`, read by the `press` utility of the
 * theme): each moves about as many pixels, thus a small box and a square give a larger share of
 * their width than a large one.
 */
export const controlSize = {
	sm: `${density.control.sm} ${density.px.sm} ${density.text.controlSm} ${density.icons.sm} ${density.iconPx.sm} ${press.sm}`,
	default: `${density.control.default} ${density.px.default} ${density.text.control} ${density.iconPx.default}`,
	// As tall as a large field, for the one action of a form or a page that stands alone.
	lg: `${density.control.lg} ${density.px.lg} ${density.text.controlLg} ${density.iconPx.lg} ${press.lg}`,
	'icon-sm': `${density.square.sm} ${density.icons.sm} ${press.icon}`,
	icon: `${density.square.default} ${press.icon}`,
	'icon-lg': `${density.square.lg} ${press.icon}`
} as const;

export type ControlSize = keyof typeof controlSize;

/** The sizes by name, in order: for a part that lists them, as its docs do. */
export const controlSizes = Object.keys(controlSize) as ControlSize[];

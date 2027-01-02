/**
 * The disclosure family's look, shared by the collapsible and the accordion: a row that opens on
 * what it holds, its label at the start and its chevron at the inline end. A change to the row, the
 * chevron or a box is made here once and both follow.
 *
 * Each value is written out whole: Tailwind finds a class only as it reads in the source.
 */

import { surface } from '@registry/lib/surface';
import { density } from '@registry/lib/density';

/** Joins the lines of one value: kept apart in the source only to be read. */
const lines = (...classes: string[]) => classes.join(' ');

/**
 * The row and its chevron, in every look. The chevron sits at the end, so it takes no room from
 * the label, and the label and the text under it start on one edge. `justify-between` puts it at
 * the inline end in a right-to-left page too. The halo is drawn outside: every look leaves the row
 * room for it.
 */
const trigger = lines(
	'flex cursor-pointer items-center justify-between gap-3 text-start',
	'font-medium text-ink outline-hidden transition-[box-shadow] duration-150',
	density.text.row,
	'data-focus-visible:shadow-focus data-disabled:cursor-not-allowed data-disabled:opacity-45'
);

const chevron = lines(
	density.icon.default,
	'shrink-0 text-ink-subtle transition-transform duration-150 ease-out motion-reduce:transition-none'
);

const content = lines(density.text.label, 'text-ink-muted');

/**
 * How a panel opens and closes: its height and its fade on one clock, the same for a collapsible
 * and for a row of an accordion. The primitive marks the start and the end of the motion; the
 * height itself is the part's own variable, set beside this.
 */
const motion = lines(
	'overflow-hidden transition-[height,opacity] duration-200 ease-out',
	'data-starting-style:h-0 data-starting-style:opacity-0 data-ending-style:h-0 data-ending-style:opacity-0',
	'motion-reduce:transition-none'
);

/**
 * The two boxed looks, as a part's `variant` values.
 *
 * The row sits 4px in from the box's edges and from the rules, so its fill under the pointer stays
 * inside them with an even gap all round, and its corner is the box's less those 4px. The text is
 * 8px into the row: 12px from the box's edge. The panel's text keeps those 12px at its sides and
 * at its foot, under the label's first letter.
 *
 * - `outline`: a white card of its own, the kit's grey under the pointer.
 * - `filled`: one soft grey panel with no edge, the row and its text on the same fill, as a filled
 *   field's; under the pointer the row goes a shade deeper, 3% of ink more, as that field does.
 */
/**
 * A boxed trigger sits the panel's room inside its card, its corner the card's less that room,
 * and its text a control's side room in. The content starts where the trigger's text does.
 */
const inset = lines(
	'm-[var(--panel-pad,0.25rem)] rounded-[var(--row-radius,0.5rem)] corner-control',
	density.px.default
);
const contentInset = 'px-[calc(var(--control-px,0.5rem)+var(--panel-pad,0.25rem))]';

const boxed = {
	outline: {
		box: surface.outline,
		trigger: `${density.section} ${inset} hovered:bg-hover`,
		content: `${contentInset} pb-3`
	},
	filled: {
		box: surface.filled,
		trigger: `${density.section} ${inset} hovered:bg-ink/3`,
		content: `${contentInset} pb-3`
	}
} as const;

export const disclosure = { trigger, chevron, content, motion, boxed } as const;

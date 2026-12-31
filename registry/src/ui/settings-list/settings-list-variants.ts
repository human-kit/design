import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { surface } from '@registry/lib/surface';

/**
 * The separators between the rows of a box: a hairline on the top edge of every row but the
 * first, so it runs from one side of the box to the other. A row one wrapper down (in a radio
 * group) counts too: its wrapper is not the first thing in the box, or it is not the wrapper's
 * first row.
 */
const separators = [
	'[&_[data-settings-row]:not(:first-child)]:border-t-[0.5px]',
	'[&>:not(:first-child)_[data-settings-row]:first-child]:border-t-[0.5px]'
].join(' ');

/**
 * A list of settings in groups, as a phone's settings app draws them: each group a title over a
 * box of rows and a line of help under it, each row a label at the start and its value or its
 * control at the end. A checkbox or a radio leads its row instead. The rows are a section row of
 * the kit, 32 under a mouse and 40 on touch, with the type of a row of a list.
 *
 * Four looks, as the kit's other boxed parts:
 * - `outline`: each group a white card with the kit's edge and small shadow.
 * - `separated`: no box, a hairline between the rows and one over and under each group.
 * - `filled`: each group a soft grey panel with no edge, its hairlines a step lighter.
 * - `ghost`: no box and no lines, the rows alone.
 *
 * The hairlines run edge to edge in every look; in a box, the text sits a step in from its edge,
 * and the title and the help line up with it.
 */
export const settingsListVariants = tv({
	slots: {
		root: 'flex flex-col gap-5 touch:gap-6',
		section: 'flex flex-col',
		title: ['px-(--settings-px) pb-1.5 font-medium text-ink-muted', density.text.meta],
		box: 'flex flex-col',
		description: ['px-(--settings-px) pt-1.5 text-ink-muted', density.text.caption],
		row: [
			'relative flex min-h-[var(--section-height,2rem)] items-start gap-3 px-(--settings-px)',
			'py-[calc((var(--section-height,2rem)-var(--row-leading,1.25rem))/2)]'
		],
		// The slot of a control: as tall as the label's first line, so the control sits on it
		// whether a description follows or not.
		// Above the label's cover, so a press on the control is the control's own.
		// In the label's type: a control drawn inline (a select's trigger, in the block its root
		// renders) sits on the line of its box, and the page's taller line put its text 1px under
		// the label's, more under a mouse.
		slot: [
			'relative z-1 flex h-[var(--row-leading,1.25rem)] max-w-[60%] min-w-0 shrink-0 items-center',
			// What stands in the slot may be narrower than its words: a select's long value is cut
			// short, where it would run over the label.
			'[&>*]:min-w-0',
			density.text.row
		],
		text: 'flex min-w-0 flex-1 flex-col gap-0.5',
		label: [
			'text-ink',
			density.text.row,
			// The label covers its row: a tap anywhere on it reaches the control.
			"after:absolute after:inset-0 after:content-['']"
		],
		rowDescription: ['text-ink-muted', density.text.caption],
		value: ['min-w-0 truncate text-ink-muted', density.text.row]
	},
	variants: {
		variant: {
			outline: {
				root: '[--settings-px:0.75rem] touch:[--settings-px:1rem]',
				box: [
					surface.outline,
					'overflow-hidden',
					separators,
					'[&_[data-settings-row]]:border-ink/12'
				]
			},
			separated: {
				root: '[--settings-px:0px]',
				box: ['border-y-[0.5px] border-ink/12', separators, '[&_[data-settings-row]]:border-ink/12']
			},
			filled: {
				root: '[--settings-px:0.75rem] touch:[--settings-px:1rem]',
				box: [surface.filled, 'overflow-hidden', separators, '[&_[data-settings-row]]:border-ink/8']
			},
			ghost: {
				root: '[--settings-px:0px]'
			}
		},
		/** Set by a row whose control leads it: a checkbox or a radio. */
		leading: { true: { slot: 'max-w-none' }, false: { slot: 'justify-end' } }
	},
	defaultVariants: { variant: 'outline', leading: false }
});

export type SettingsListVariant = NonNullable<VariantProps<typeof settingsListVariants>['variant']>;

/** The looks by name, in order: for a part that lists them, as its docs do. */
export const settingsListLooks: SettingsListVariant[] = ['outline', 'separated', 'filled', 'ghost'];

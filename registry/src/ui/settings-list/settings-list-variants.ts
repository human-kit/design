import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { surface } from '@registry/lib/surface';

/**
 * The separators between the rows of a box: a hairline over every row but the first, from where
 * its text starts, past a leading checkbox or radio, to the end of the box. It is drawn on the
 * row's body, which is the row without what leads it. A row one wrapper down (in a radio group)
 * counts too: its wrapper is not the first thing in the box, or it is not the wrapper's first row.
 */
const separators = [
	'[&_[data-settings-row]:not(:first-child)>[data-settings-row-body]]:border-t-[0.5px]',
	'[&>:not(:first-child)_[data-settings-row]:first-child>[data-settings-row-body]]:border-t-[0.5px]',
	// The rule's line comes out of the padding, so every row is as tall as the first.
	'[&_[data-settings-row]:not(:first-child)>[data-settings-row-body]]:pt-[calc(var(--settings-py)-1px)]',
	'[&>:not(:first-child)_[data-settings-row]:first-child>[data-settings-row-body]]:pt-[calc(var(--settings-py)-1px)]'
].join(' ');

/**
 * A list of settings in groups, as a phone's settings app draws them: each group a title over a
 * box of rows and a line of help under it, each row a label at the start and its value or its
 * control at the end. A checkbox or a radio leads its row instead. The rows are a section row of
 * the kit, 32 under a mouse and 40 on touch, with the type of a row of a list.
 *
 * Four looks, as the kit's other boxed parts:
 * - `outline`: each group a white card with the kit's small shadow.
 * - `separated`: no box, a hairline between the rows and one over and under each group.
 * - `filled`: each group a soft grey panel with no edge, its hairlines a step lighter.
 * - `ghost`: no box and no lines, the rows alone.
 *
 * The hairlines start at the rows' text; in a box, the text sits a step in from its edge, and
 * the title and the help line up with it.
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
			'[--settings-py:calc((var(--section-height,2rem)-var(--row-leading,1.25rem))/2)] py-(--settings-py)'
		],
		// The row's words and what ends it. Its margins give back the row's padding, so the rule on
		// its top edge is the row's and reaches the row's end.
		body: '-my-(--settings-py) -me-(--settings-px) flex min-w-0 flex-1 items-start gap-3 self-stretch py-(--settings-py) pe-(--settings-px)',
		// A row that goes somewhere says so, as a phone's settings do.
		chevron: [
			'mt-[calc((var(--row-leading,1.25rem)-0.875rem)/2)] size-3.5 shrink-0 text-ink-subtle rtl:rotate-180',
			'touch:mt-[calc((var(--row-leading,1.25rem)-1rem)/2)] touch:size-4'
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
			// Through a box with no box of its own too, as the one round a set of toggles.
			'[&>*]:min-w-0 [&>.contents>*]:min-w-0',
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
					'[&_[data-settings-row-body]]:border-ink/12'
				]
			},
			separated: {
				root: '[--settings-px:0px]',
				box: [
					'border-y-[0.5px] border-ink/12',
					separators,
					'[&_[data-settings-row-body]]:border-ink/12'
				]
			},
			filled: {
				root: '[--settings-px:0.75rem] touch:[--settings-px:1rem]',
				box: [
					surface.filled,
					'overflow-hidden',
					separators,
					'[&_[data-settings-row-body]]:border-ink/8'
				]
			},
			ghost: {
				root: '[--settings-px:0px]'
			}
		},
		/** Set by a row whose control leads it: a checkbox or a radio. */
		leading: { true: { slot: 'max-w-none' }, false: { slot: 'justify-end' } },
		/** Set by a row with an `href`: the whole row is the link, and greys as one. */
		link: {
			true: {
				row: [
					'outline-hidden has-[>[data-settings-row-body]_a:focus-visible]:shadow-focus-inset',
					'[@media(hover:hover)]:has-[a:hover]:bg-hover has-[a:active]:bg-hover'
				],
				label: 'outline-hidden',
				// A value drawn over the link's cover lets the press through to it.
				slot: 'pointer-events-none'
			}
		}
	},
	compoundVariants: [
		// With no box to grey, the link's fill stands out past the words, which stay in line.
		{
			variant: ['separated', 'ghost'],
			link: true,
			class: { row: '-mx-2 rounded-[var(--row-radius,0.5rem)] corner-control px-2' }
		}
	],
	defaultVariants: { variant: 'outline', leading: false, link: false }
});

export type SettingsListVariant = NonNullable<VariantProps<typeof settingsListVariants>['variant']>;

/** The looks by name, in order: for a part that lists them, as its docs do. */
export const settingsListLooks: SettingsListVariant[] = ['outline', 'separated', 'filled', 'ghost'];

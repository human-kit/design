import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * The steps of a process and where it stands: the ones done carry a tick in the kit's
 * primary, as a checked box does; the current one is ringed in it; the ones ahead are plain.
 * It shows the way, it does not move along it: the page sets `current`.
 *
 * Both orientations draw the same parts in the same order (mark, words, line) and only lay
 * them out differently, so a change of orientation moves the parts instead of redrawing them.
 */
export const stepperVariants = tv({
	slots: {
		root: 'flex text-body',
		step: 'min-w-0',
		// 20px, one line of body text tall, so the label beside it sits centred on it.
		// Its fill, ring and ink ease as the state changes, as a checkbox's do.
		marker: [
			'grid size-5 shrink-0 place-items-center rounded-full text-caption font-medium tabular-nums',
			'transition-[background-color,box-shadow,color] duration-150 ease-out motion-reduce:transition-none',
			'[&_svg]:size-3'
		],
		text: 'flex min-w-0 flex-col',
		// The label keeps the width of its medium weight in every state: becoming current does
		// not push the steps after it. The weight eases with the ink.
		label: [
			'grid min-w-0 transition-[color,font-weight] duration-150 ease-out motion-reduce:transition-none',
			'after:invisible after:h-0 after:overflow-hidden after:font-medium after:whitespace-nowrap after:content-[attr(data-label)]'
		],
		description: 'text-small text-ink-muted',
		// The line between two steps, and the primary filling it from the step before once that
		// one is done: the way covered so far.
		connector:
			'relative shrink-0 overflow-hidden bg-line forced-colors:forced-color-adjust-none forced-colors:bg-[GrayText]',
		fill: [
			'absolute inset-0 scale-0 bg-primary forced-colors:bg-[Highlight]',
			'transition-[scale] duration-300 ease-out motion-reduce:transition-none'
		]
	},
	variants: {
		/** How a step ahead is drawn: on a control's edge, or on the kit's filled grey with none. */
		variant: { outline: {}, filled: {} },
		orientation: {
			horizontal: {
				root: 'w-full items-start gap-2',
				// Every step but the last stretches, and its line fills what is left of it.
				step: 'flex items-start gap-2 not-last:flex-1',
				connector: 'mt-2.5 h-px min-w-4 flex-1',
				fill: 'ltr:origin-left rtl:origin-right'
			},
			vertical: {
				root: 'flex-col',
				// The mark and the line under it in one column as wide as the mark, the words in the
				// other: a line that eases from a row into it does not push the words aside.
				step: 'grid grid-cols-[1.25rem_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-2.5',
				marker: 'col-start-1 row-start-1',
				text: 'col-start-2 row-span-2 row-start-1 [li:not(:last-child)>&]:pb-4',
				connector: 'col-start-1 row-start-2 my-1 min-h-3 w-px justify-self-center',
				fill: 'origin-top'
			}
		},
		status: {
			done: {
				marker:
					'bg-primary text-on-primary forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]',
				label: 'text-ink',
				fill: 'scale-100'
			},
			current: {
				marker:
					'bg-surface text-primary ring-1 ring-primary forced-colors:outline-3 forced-colors:outline-solid forced-colors:outline-[Highlight]',
				label: 'font-medium text-ink'
			},
			upcoming: {
				marker: 'text-ink-subtle forced-colors:outline-1 forced-colors:outline-solid',
				label: 'text-ink-muted'
			}
		}
	},
	compoundVariants: [
		{ variant: 'outline', status: 'upcoming', class: { marker: 'bg-surface shadow-control' } },
		{ variant: 'filled', status: 'upcoming', class: { marker: 'bg-ink/4' } }
	],
	defaultVariants: { variant: 'outline', orientation: 'horizontal', status: 'upcoming' }
});

export type StepperVariant = NonNullable<VariantProps<typeof stepperVariants>['variant']>;
export type StepperOrientation = NonNullable<VariantProps<typeof stepperVariants>['orientation']>;
export type StepperStatus = NonNullable<VariantProps<typeof stepperVariants>['status']>;
export type StepperStep = { label: string; description?: string };

import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * The steps of a process and where it stands: the ones done carry a tick in the kit's
 * primary, as a checked box does; the current one is ringed in it; the ones ahead are plain.
 * It shows the way, it does not move along it: the page sets `current`.
 *
 * A horizontal one in less than 32rem, as on a phone, has no room for a name beside each mark:
 * the marks share the width, and the name of the current step goes under them.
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
		// The label keeps the room of its medium weight in every state: becoming current does
		// not push the steps after it. The weight eases with the ink.
		label: [
			'grid min-w-0 transition-[color,font-weight] duration-150 ease-out motion-reduce:transition-none',
			'after:invisible after:font-medium after:content-[attr(data-label)]'
		],
		labelText: '',
		// The names for the narrow form, one over another in a single cell: the line under the
		// marks is as tall as the longest, so the page below does not jump from step to step.
		caption: 'hidden basis-full text-center',
		captionStep: 'col-start-1 row-start-1 flex min-w-0 flex-col wrap-break-word',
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
		/** How a step ahead is drawn: white with a mark's ring, or the grey of a filled button. */
		variant: { outline: {}, filled: {} },
		orientation: {
			horizontal: {
				// The intrinsic width is what it takes where nothing gives it one, as a container
				// cannot take it from what it holds.
				root: '@container/stepper w-full flex-wrap items-start gap-2 [contain-intrinsic-inline-size:20rem]',
				// Every step but the last stretches, and its line fills what is left of it.
				step: 'flex items-start gap-2 nth-last-[n+3]:flex-1',
				connector: 'mt-2.5 h-px min-w-4 flex-1',
				text: '@max-lg/stepper:sr-only',
				label: 'after:h-0 after:overflow-hidden after:whitespace-nowrap',
				labelText: 'truncate',
				caption: '@max-lg/stepper:grid',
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
				// A long name takes more lines; both weights share one cell.
				label: 'wrap-break-word after:col-start-1 after:row-start-1',
				labelText: 'col-start-1 row-start-1',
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
				marker: 'text-ink-muted forced-colors:outline-1 forced-colors:outline-solid',
				label: 'text-ink-muted'
			}
		}
	},
	compoundVariants: [
		{ variant: 'outline', status: 'upcoming', class: { marker: 'bg-surface shadow-mark' } },
		{ variant: 'filled', status: 'upcoming', class: { marker: 'bg-filled' } }
	],
	defaultVariants: { variant: 'outline', orientation: 'horizontal', status: 'upcoming' }
});

export type StepperVariant = NonNullable<VariantProps<typeof stepperVariants>['variant']>;
export type StepperOrientation = NonNullable<VariantProps<typeof stepperVariants>['orientation']>;
export type StepperStatus = NonNullable<VariantProps<typeof stepperVariants>['status']>;
export type StepperStep = { label: string; description?: string };

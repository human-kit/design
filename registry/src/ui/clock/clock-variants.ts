import { tv, type VariantProps } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * A time on wheels, out of a field: the time picker's panel standing on its own. A band behind
 * the wheels marks the chosen row, and the wheels fade at the top and the bottom, so what is
 * past the band reads as more of the wheel.
 */
export const clockVariants = tv({
	slots: {
		root: 'inline-flex flex-col gap-1 text-body text-ink data-disabled:opacity-45',
		frame: 'w-fit',
		// The band is the root's own overlay, sent behind the columns: in its own stacking
		// context, so it stays over the card's fill.
		clock: [
			'relative isolate flex items-center',
			'mask-[linear-gradient(to_bottom,transparent,black_30%,black_70%,transparent)]'
		],
		band: [density.row, '-z-1 rounded-[var(--row-radius,0.5rem)] corner-control bg-hover'],
		separator: 'text-ink-subtle',
		// Seven rows of the kit's 24px, the chosen one in the middle and three on each side; five of
		// its 36px on a touch device.
		// The wheels are scrolled to the time on the client, which the server cannot do: until then
		// they are not shown, and come in at their place instead of jumping to it.
		column: [
			density.wheel,
			'w-10 overflow-y-auto rounded-[calc(var(--panel-radius,0.75rem)-var(--panel-pad,0.25rem)*var(--corner-scale,1))] outline-hidden',
			'opacity-0 transition-opacity duration-150 ease-out in-data-settled:opacity-100 motion-reduce:transition-none',
			'[scrollbar-width:none] [&::-webkit-scrollbar]:hidden'
		],
		// No fill on the chosen row: the band already marks it. Ink and weight lift it.
		item: [
			density.row,
			density.text.row,
			'flex cursor-default items-center justify-center text-ink-subtle tabular-nums transition-ink',
			'hover:text-ink data-selected:font-medium data-selected:text-ink',
			// The keyboard focus of a column: the kit's focus drawn inward on the chosen row, as one
			// outside it would be cut by the scroll.
			'rounded-[var(--row-radius,0.5rem)] corner-control in-data-focus-visible:data-selected:shadow-focus-inset',
			'data-disabled:cursor-not-allowed data-disabled:opacity-45'
		]
	},
	variants: {
		variant: {
			// A card of its own around the wheels.
			outline: {
				frame:
					'rounded-[var(--panel-radius,0.75rem)] bg-surface p-[var(--panel-pad,0.25rem)] shadow-sm'
			},
			// On a soft grey with no edge, as a filled field.
			filled: {
				frame: 'rounded-[var(--panel-radius,0.75rem)] bg-ink/4 p-[var(--panel-pad,0.25rem)]'
			},
			// The wheels straight on the surface they sit on, for a clock inside a card or a panel.
			ghost: {}
		}
	},
	defaultVariants: { variant: 'outline' }
});

export type ClockVariant = NonNullable<VariantProps<typeof clockVariants>['variant']>;

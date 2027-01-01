import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * No border: a translucent rail and a white thumb that floats on it. Pressed, the thumb
 * stretches towards where it is going: off it grows to the right from its place, on it steps
 * back by as much as it grows so its right edge stays. It lands on a curve that settles
 * rather than stops. It can be dragged and thrown too (`lib/thumb-drag`).
 */
export const switchVariants = tv({
	slots: {
		root: [
			'hit-area relative inline-flex shrink-0 cursor-pointer items-center rounded-full ps-[calc(0.125rem*var(--choice-scale,1))] outline-hidden select-none',
			// The thumb is dragged across; a finger that goes down the page still scrolls it. Over the
			// label's area, which covers the row on touch and would take the finger instead.
			'touch-pan-y touch:z-1',
			// The thumb travels towards the end of the line, which right to left is the left.
			'rtl:[--thumb-travel:-1]',
			'bg-track-strong inset-shadow-2xs transition-[background-color,box-shadow,opacity] duration-200 ease-out',
			'data-checked:bg-primary data-checked:shadow-primary-inset',
			// The colour says the state, the halo says the focus.
			'data-focus-visible:shadow-focus',
			// The error line is always there and clear until it applies: only its colour moves.
			'ring-1 ring-transparent data-invalid:ring-danger-solid',
			'data-invalid:data-focus-visible:shadow-invalid-focus',
			'data-disabled:cursor-not-allowed data-disabled:opacity-45',
			'data-readonly:cursor-default'
		],
		thumb: [
			'pointer-events-none block rounded-full bg-white shadow-knob',
			'transition-[translate,width] duration-260 ease-(--ease-glide) motion-reduce:transition-none'
		]
	},
	// Read-only keeps its focus, but the thumb no longer reaches for the other side.
	variants: {
		size: {
			// 16px, for a dense panel of settings where each row is a line of small text.
			sm: {
				root: 'h-[calc(1rem*var(--choice-scale,1))] w-[calc(1.75rem*var(--choice-scale,1))]',
				thumb: [
					'size-[calc(0.75rem*var(--choice-scale,1))] data-checked:translate-x-[calc(0.75rem*var(--choice-scale,1)*var(--thumb-travel,1))]',
					'data-pressed:not-data-readonly:w-[calc(1rem*var(--choice-scale,1))] data-checked:data-pressed:not-data-readonly:translate-x-[calc(0.5rem*var(--choice-scale,1)*var(--thumb-travel,1))]'
				]
			},
			// Its rail stands 20px: on the line of a label, it is no taller than the text.
			default: {
				root: 'h-[calc(1.25rem*var(--choice-scale,1))] w-[calc(2.25rem*var(--choice-scale,1))]',
				thumb: [
					'size-[calc(1rem*var(--choice-scale,1))] data-checked:translate-x-[calc(1rem*var(--choice-scale,1)*var(--thumb-travel,1))]',
					'data-pressed:not-data-readonly:w-[calc(1.25rem*var(--choice-scale,1))] data-checked:data-pressed:not-data-readonly:translate-x-[calc(0.75rem*var(--choice-scale,1)*var(--thumb-travel,1))]'
				]
			},
			// The height of the default button, for a setting in a toolbar.
			lg: {
				root: 'h-[calc(1.5rem*var(--choice-scale,1))] w-[calc(2.5rem*var(--choice-scale,1))]',
				thumb: [
					'size-[calc(1.25rem*var(--choice-scale,1))] data-checked:translate-x-[calc(1rem*var(--choice-scale,1)*var(--thumb-travel,1))]',
					'data-pressed:not-data-readonly:w-[calc(1.5rem*var(--choice-scale,1))] data-checked:data-pressed:not-data-readonly:translate-x-[calc(0.75rem*var(--choice-scale,1)*var(--thumb-travel,1))]'
				]
			}
		}
	},
	defaultVariants: { size: 'default' }
});

export type SwitchSize = NonNullable<VariantProps<typeof switchVariants>['size']>;

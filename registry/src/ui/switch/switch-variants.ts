import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * No border: a translucent rail and a white thumb that floats on it. Pressed, the thumb
 * stretches towards where it is going: off it grows to the right from its place, on it steps
 * back by as much as it grows so its right edge stays. It lands on a curve that settles
 * rather than stops.
 */
export const switchVariants = tv({
	slots: {
		root: [
			'hit-area relative inline-flex shrink-0 cursor-pointer items-center rounded-full pl-0.5 outline-hidden select-none',
			'bg-track-strong inset-shadow-2xs transition-[background-color,box-shadow,opacity] duration-200 ease-out',
			'data-checked:bg-primary data-checked:shadow-primary-inset',
			// The colour says the state, the halo says the focus.
			'data-focus-visible:shadow-focus',
			'data-invalid:shadow-invalid data-invalid:data-focus-visible:shadow-invalid-focus',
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
				root: 'h-4 w-7',
				thumb: [
					'size-3 data-checked:translate-x-3',
					'data-pressed:not-data-readonly:w-4 data-checked:data-pressed:not-data-readonly:translate-x-2'
				]
			},
			// Its rail stands 20px: on the line of a label, it is no taller than the text.
			default: {
				root: 'h-5 w-9',
				thumb: [
					'size-4 data-checked:translate-x-4',
					'data-pressed:not-data-readonly:w-5 data-checked:data-pressed:not-data-readonly:translate-x-3'
				]
			},
			// The height of the default button, for a setting in a toolbar.
			lg: {
				root: 'h-6 w-10',
				thumb: [
					'size-5 data-checked:translate-x-4',
					'data-pressed:not-data-readonly:w-6 data-checked:data-pressed:not-data-readonly:translate-x-3'
				]
			}
		}
	},
	defaultVariants: { size: 'default' }
});

export type SwitchSize = NonNullable<VariantProps<typeof switchVariants>['size']>;

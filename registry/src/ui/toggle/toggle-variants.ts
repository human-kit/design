import { tv, type VariantProps } from '@registry/lib/utils';
import { controlSize } from '@registry/lib/control';
import { density } from '@registry/lib/density';

/**
 * How an `outline` toggle, or a chip of an outline group, looks while it is on: a flat grey with
 * no line and no shadow, thus a key held down beside the raised ones. The press shows the same
 * grey. A system that asks for more contrast gets its line (`shadow-filled`).
 */
export const toggleHeld = [
	'data-pressed:bg-filled data-selected:bg-filled',
	'data-selected:hovered:not-data-pressed:bg-filled-hover data-selected:data-pressed:bg-filled-pressed',
	'data-selected:not-data-focus-visible:shadow-filled'
];

/**
 * A button that stays in when pressed: bold in an editor, a filter left on. In, it keeps its
 * shape and takes a grey fill, the label in full ink; nothing else moves. The press shows the
 * same fill, so it already looks like what it leads to.
 */
export const toggleVariants = tv({
	base: [
		'relative inline-flex shrink-0 cursor-pointer items-center justify-center font-[number:var(--control-weight,500)] whitespace-nowrap select-none',
		density.gap,
		density.radius,
		'text-ink-muted outline-hidden',
		// Pressed it gives a little, as a button does (the theme's `press`); its fill is there at once.
		'press',
		'hovered:text-ink',
		'data-pressed:bg-hover data-selected:bg-hover data-selected:text-ink',
		'data-focus-visible:shadow-focus',
		'data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-45',
		'[&_svg]:pointer-events-none [&_svg]:shrink-0',
		density.icons.default
	],
	variants: {
		variant: {
			// No box until the pointer is on it: for a toolbar of icons.
			ghost: 'hovered:not-data-pressed:not-data-selected:bg-hover',
			// The raised box of an outline button, beside the buttons of a form. On, it lies flat.
			outline: [
				'bg-control not-data-focus-visible:shadow-control',
				'hovered:not-data-pressed:not-data-selected:bg-control-hover',
				'hovered:not-data-pressed:not-data-selected:not-data-focus-visible:shadow-control-hover',
				'data-pressed:not-data-focus-visible:shadow-filled',
				...toggleHeld
			]
		},
		// A button's sizes: a toggle beside a button stands as tall as it.
		size: controlSize
	},
	defaultVariants: { variant: 'ghost', size: 'default' }
});

export type ToggleVariant = NonNullable<VariantProps<typeof toggleVariants>['variant']>;
export type ToggleSize = NonNullable<VariantProps<typeof toggleVariants>['size']>;

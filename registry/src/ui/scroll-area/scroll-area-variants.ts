import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A region that scrolls on its own: the browser's scrolling, kept, with a thin bar in the
 * kit's grey. With `fade`, the content thins out at an edge it continues past, so the cut
 * reads as more to come. When it overflows it takes the keyboard's focus, so the arrows
 * scroll it too.
 */
export const scrollAreaVariants = tv({
	base: [
		'min-h-0 min-w-0 rounded-[inherit] outline-hidden [scrollbar-width:thin]',
		'[scrollbar-color:color-mix(in_oklch,var(--ink)_22%,transparent)_transparent]',
		'focus-visible:shadow-focus-inset'
	],
	variants: {
		orientation: {
			vertical: 'overflow-x-hidden overflow-y-auto',
			horizontal: 'overflow-x-auto overflow-y-hidden',
			both: 'overflow-auto'
		},
		fade: { true: '', false: '' }
	},
	compoundVariants: [
		// Each edge fades over what is left to scroll toward it, up to 1.5rem (theme.css).
		{ orientation: 'vertical', fade: true, class: 'scroll-fade-y' },
		{ orientation: 'horizontal', fade: true, class: 'scroll-fade-x' }
	],
	defaultVariants: { orientation: 'vertical', fade: false }
});

export type ScrollAreaOrientation = NonNullable<
	VariantProps<typeof scrollAreaVariants>['orientation']
>;

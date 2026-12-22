import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A link inside a line of text: underlined, so it is found without colour, on a thin line
 * that firms up under the pointer. Off to another site, it says so with an arrow and in
 * words, and opens in a new tab. The one to the page being shown is in full ink, and one that
 * is not available is quiet and unlined.
 */
export const linkVariants = tv({
	base: [
		'rounded-[2px] underline decoration-1 underline-offset-[3px] outline-hidden',
		'transition-[color,text-decoration-color] duration-150 focus-visible:shadow-focus',
		'[&_svg]:ms-0.5 [&_svg]:inline [&_svg]:size-[0.85em] [&_svg]:align-[-0.05em]',
		// Not available: the quiet ink and no line, so it no longer asks for a press.
		'data-disabled:cursor-default data-disabled:text-ink-subtle data-disabled:decoration-transparent'
	],
	variants: {
		variant: {
			// The ink of the text around it, the line in a lighter grey.
			default:
				'text-ink decoration-ink/30 not-data-disabled:hover:decoration-ink data-current:decoration-ink',
			// For a link among quiet words: muted, its line only under the pointer.
			muted: [
				'text-ink-muted decoration-transparent data-current:text-ink',
				'not-data-disabled:hover:text-ink not-data-disabled:hover:decoration-ink/60'
			]
		}
	},
	defaultVariants: { variant: 'default' }
});

export type LinkVariant = NonNullable<VariantProps<typeof linkVariants>['variant']>;

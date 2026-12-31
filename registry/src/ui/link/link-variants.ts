import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A link inside a line of text: underlined, so it is found without colour, on a thin line that
 * firms up and settles toward the words under the pointer, and it dims as soon as it is pressed.
 * Off to another site, it says so with an arrow that nudges its way out, and in words, and opens
 * in a new tab. The one to the page being shown is in full ink, and one that is not available is
 * quiet and unlined.
 */
export const linkVariants = tv({
	base: [
		'rounded-[3px] underline decoration-1 underline-offset-[3px] outline-hidden focus-visible:shadow-focus',
		// Room to hit and to ring, taken back by the margin so the line does not move.
		'-mx-0.5 -my-0.5 box-decoration-clone px-0.5 py-0.5 touch:-my-2 touch:py-2',
		// In at once, back softly: the dim answers the finger at touch-down.
		'transition-[color,text-decoration-color,text-decoration-thickness,text-underline-offset,opacity] duration-250 ease-out',
		'not-data-disabled:active:opacity-45 not-data-disabled:active:duration-0 data-pressed:opacity-45 data-pressed:duration-0',
		'[&_svg]:ms-px [&_svg]:inline-block [&_svg]:size-[0.85em] [&_svg]:align-[-0.05em] rtl:[&_svg]:-scale-x-100',
		'[&_svg]:transition-[translate] [&_svg]:duration-(--duration-spring-snappy) [&_svg]:ease-spring-snappy motion-reduce:[&_svg]:transition-none',
		'motion-safe:not-data-disabled:hover:[&_svg]:translate-x-[1.5px] motion-safe:not-data-disabled:hover:[&_svg]:-translate-y-[1.5px]',
		'motion-safe:data-pressed:[&_svg]:translate-x-[1.5px] motion-safe:data-pressed:[&_svg]:-translate-y-[1.5px]',
		// Not available: the quiet ink and no line, so it no longer asks for a press.
		'data-disabled:cursor-default data-disabled:text-ink-subtle data-disabled:decoration-transparent'
	],
	variants: {
		variant: {
			// The ink of the text around it, the line in a lighter grey.
			default: [
				'text-ink decoration-ink/30 data-current:decoration-ink',
				'not-data-disabled:hover:decoration-ink not-data-disabled:hover:decoration-[1.5px] not-data-disabled:hover:underline-offset-2'
			],
			// For a link among quiet words: muted, its line rising into place under the pointer.
			muted: [
				'text-ink-muted underline-offset-[5px] decoration-transparent data-current:text-ink',
				'not-data-disabled:hover:text-ink not-data-disabled:hover:decoration-ink/60 not-data-disabled:hover:underline-offset-[3px]'
			]
		}
	},
	defaultVariants: { variant: 'default' }
});

export type LinkVariant = NonNullable<VariantProps<typeof linkVariants>['variant']>;

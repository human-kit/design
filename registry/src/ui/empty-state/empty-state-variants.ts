import { tv, type VariantProps } from '@registry/lib/utils';

/*
 * The entrance of the IVF tracker's empty bodies: each piece rises 8px into place on the
 * spring, a beat after the one before it (mark, words, actions). A CSS animation, not a script:
 * the server's HTML plays it too, a page without JS still ends on the drawn state, and
 * hydration does not replay it. `backwards` holds the first frame through the delay only.
 * Reduced motion keeps a short fade and drops the rise.
 */
const enter = [
	'animate-in fade-in-0 slide-in-from-bottom-2 fill-mode-backwards animation-duration-[600ms] ease-(--ease-spring)',
	'motion-reduce:animation-duration-[200ms] motion-reduce:ease-out motion-reduce:[--tw-enter-translate-y:0px]'
];

/**
 * What a list, a table or a page says while it has nothing to show: a thin mark, a title, a
 * line on why, and the action that fills it. Centred in the space the content would take.
 */
export const emptyStateVariants = tv({
	slots: {
		root: 'flex w-full flex-col items-center justify-center text-center',
		// A bare outline, no tile: it says what kind of nothing this is without asking to be
		// pressed. Its stroke is thinned to a hairline, lighter than the text under it.
		icon: [...enter, 'grid shrink-0 place-items-center text-ink-subtle'],
		title: [...enter, 'font-medium text-ink [--tw-animation-delay:70ms]'],
		description: [...enter, 'max-w-80 text-ink-muted [--tw-animation-delay:70ms]'],
		actions: [...enter, 'flex flex-wrap justify-center gap-1.5 [--tw-animation-delay:140ms]']
	},
	variants: {
		variant: {
			// Bare, for the body of a table, a panel or a page that is already a surface.
			ghost: {},
			// A card of its own, for a page section that would otherwise be blank.
			outline: { root: 'rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-sm' },
			// On a soft grey with no edge, as a filled field: lighter than a card.
			filled: { root: 'rounded-[var(--panel-radius,0.75rem)] bg-ink/4' }
		},
		size: {
			// The body of a table, a list or a popover: a smaller mark, the row's type.
			sm: {
				root: 'px-3 py-6',
				icon: 'mb-2 [&_svg]:size-6 [&_svg]:stroke-[1.25]',
				title: 'text-body',
				description: 'text-small',
				actions: 'mt-3'
			},
			// The body of a page or a panel.
			default: {
				root: 'px-6 py-10',
				icon: 'mb-3 [&_svg]:size-8 [&_svg]:stroke-1',
				title: 'text-emphasis',
				description: 'mt-0.5 text-body',
				actions: 'mt-4'
			}
		}
	},
	defaultVariants: { variant: 'ghost', size: 'default' }
});

export type EmptyStateVariant = NonNullable<VariantProps<typeof emptyStateVariants>['variant']>;
export type EmptyStateSize = NonNullable<VariantProps<typeof emptyStateVariants>['size']>;

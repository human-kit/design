import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * Something is loading: the kit's turning circle, the one a pending button wears, for an
 * area that waits on its data. With `label` it says what in words beside it; without, the
 * words are there only for a screen reader.
 */
export const spinnerVariants = tv({
	slots: {
		root: 'inline-flex items-center gap-2 text-ink-subtle',
		icon: 'shrink-0 animate-spin motion-reduce:animate-none',
		label: 'text-ink-muted'
	},
	variants: {
		size: {
			sm: { icon: 'size-3.5', label: 'text-small' },
			default: { icon: 'size-4', label: 'text-body' },
			lg: { root: 'flex-col gap-2.5', icon: 'size-6', label: 'text-body' }
		}
	},
	defaultVariants: { size: 'default' }
});

export type SpinnerSize = NonNullable<VariantProps<typeof spinnerVariants>['size']>;

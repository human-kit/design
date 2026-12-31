import { barSurface } from '@registry/lib/surface';
import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A row of menus. `ghost` is the names alone, for a header; `outline` and
 * `filled` are a box around them.
 */
export const menubarVariants = tv({
	base: 'relative isolate flex w-fit max-w-full flex-wrap items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch [&>[data-menubar-pill]]:-z-10',
	variants: {
		variant: {
			ghost: '',
			outline: barSurface.outline,
			filled: barSurface.filled
		}
	},
	defaultVariants: { variant: 'ghost' }
});

export type MenubarVariant = NonNullable<VariantProps<typeof menubarVariants>['variant']>;

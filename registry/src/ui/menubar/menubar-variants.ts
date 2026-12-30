import { material } from '@registry/lib/material';
import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A row of menus. `ghost` is the names alone, for a header; `outline` is a translucent card around
 * them, its corner the names' plus the room to them, so the two run parallel.
 */
export const menubarVariants = tv({
	base: 'relative isolate flex w-fit max-w-full flex-wrap items-center gap-0.5 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch [&>[data-menubar-pill]]:-z-10',
	variants: {
		variant: {
			ghost: '',
			outline: [
				'rounded-[calc(var(--control-radius,0.5rem)+var(--panel-pad,0.25rem)*var(--corner-scale,1))] p-[var(--panel-pad,0.25rem)] shadow-md',
				material
			]
		}
	},
	defaultVariants: { variant: 'ghost' }
});

export type MenubarVariant = NonNullable<VariantProps<typeof menubarVariants>['variant']>;

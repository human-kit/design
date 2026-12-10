import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * The ledge under an overlay where its buttons live: the dialog's and the drawer's footer. 4px
 * from the edge, so a button's 8px corner and the panel's curve as one. An empty footer is not
 * drawn: a grey strip with nothing on it reads as something broken.
 *
 * Write the buttons in reading order, the main action last. `horizontal` lines them up at the
 * end from `sm` up and stacks them below it; `vertical` stacks them at every width, each as wide
 * as the footer. Stacked, the main action comes first, on top.
 */
export const overlayFooterVariants = tv({
	base: 'flex shrink-0 gap-2 border-t border-line bg-surface-muted p-[var(--panel-pad,0.25rem)] empty:hidden',
	variants: {
		orientation: {
			horizontal: 'flex-col-reverse sm:flex-row sm:justify-end',
			vertical: 'flex-col-reverse'
		}
	},
	defaultVariants: { orientation: 'horizontal' }
});

export type OverlayFooterOrientation = NonNullable<
	VariantProps<typeof overlayFooterVariants>['orientation']
>;

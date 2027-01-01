import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * The ledge under an overlay where its buttons live: the dialog's and the drawer's footer. 4px
 * from the edge, so a button's 8px corner and the panel's curve as one. An empty footer is not
 * drawn: a grey strip with nothing on it reads as something broken.
 *
 * Write the buttons in reading order, the main action last. `horizontal` lines them up at the
 * end from `sm` up and stacks them below it; `vertical` stacks them at every width, each as wide
 * as the footer. Stacked, the main action comes first, on top.
 *
 * Where the body runs under it (`data-floats`, `lib/scroll-under`) there is no ledge either: a
 * strip beside a fade would cut it. On touch there is no ledge: the buttons stand on the panel
 * itself, as far from its edge as the text, a box fewer on a small screen. In a row they share the width half and half, the main
 * action at the end, where a thumb reaches it.
 */
export const overlayFooterVariants = tv({
	base: [
		'flex shrink-0 gap-2 border-t border-line bg-surface-muted p-[var(--panel-pad,0.25rem)] empty:hidden',
		// Clear and not gone, thus the buttons stay where they were.
		'data-floats:border-transparent data-floats:bg-transparent',
		'touch:gap-3 touch:border-t-0 touch:bg-transparent touch:px-[var(--overlay-px,0.75rem)] touch:pt-1 touch:pb-[var(--overlay-px,0.75rem)]'
	],
	variants: {
		// Stacked, each button is as wide as the footer: it keeps its fill's press and not its
		// shrink, as a full-width button does (the theme's `press`).
		// The buttons are styled from here as `[:where(&)>:where(*)]`, not `*:`, which the browser
		// tries on every element of the page. With no specificity, a class of the button's wins.
		orientation: {
			horizontal:
				// On touch a row whose labels do not fit half each breaks in two, the main action on top.
				// The least width is written with a class's weight: it has to win over the button's `min-w-0`.
				'flex-col-reverse max-sm:[:where(&)>:where(*)]:[--press-full:none] sm:flex-row sm:justify-end touch:flex-row touch:flex-wrap-reverse touch:[&>*]:min-w-fit touch:[:where(&)>:where(*)]:flex-1 touch:[:where(&)>:where(*)]:[--press-full:initial]',
			vertical: 'flex-col-reverse [:where(&)>:where(*)]:[--press-full:none]'
		}
	},
	defaultVariants: { orientation: 'horizontal' }
});

/**
 * A `<form>` around the body and the footer, as one writes it for the footer's button to submit,
 * is a column as the panel is: the body still scrolls and the footer stays in view, above a
 * phone's keyboard too. It has no specificity, so a class of the form's own wins.
 */
export const overlayForm = [
	'[:where(&>form:has(>[data-overlay-part]))]:flex',
	'[:where(&>form:has(>[data-overlay-part]))]:min-h-0',
	'[:where(&>form:has(>[data-overlay-part]))]:flex-1',
	'[:where(&>form:has(>[data-overlay-part]))]:flex-col'
].join(' ');

export type OverlayFooterOrientation = NonNullable<
	VariantProps<typeof overlayFooterVariants>['orientation']
>;

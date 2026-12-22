import { tv, type VariantProps } from '@registry/lib/utils';
import { overlayForm } from '@registry/lib/overlay-footer';
import { viewportFit } from '@registry/lib/visual-viewport';

export const dialogContentVariants = tv({
	base: [
		// A column that never grows past the viewport: a long body scrolls inside the panel,
		// and the footer, with the button that saves, stays on screen. With a phone's keyboard up
		// it is centred in the part above it, and as short as that.
		'relative flex w-[calc(100vw-2rem)] flex-col overflow-hidden',
		viewportFit.centred,
		overlayForm,
		'rounded-[var(--panel-radius,0.75rem)] bg-overlay text-body text-ink shadow-xl outline-hidden',
		// `animation-duration`, never `duration-*`: that utility also sets the transition's,
		// and a layout change while the panel enters would animate.
		'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-95 data-entering:animation-duration-[100ms]',
		'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-95 data-exiting:animation-duration-[100ms]'
	],
	variants: {
		/** How wide the panel gets. Below each width, it fills the viewport less 1rem a side. */
		size: {
			sm: 'max-w-lg',
			md: 'max-w-xl',
			lg: 'max-w-2xl',
			xl: 'max-w-3xl'
		}
	},
	defaultVariants: { size: 'sm' }
});

export type DialogSize = NonNullable<VariantProps<typeof dialogContentVariants>['size']>;

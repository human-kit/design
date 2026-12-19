import { floatingPanel } from '@registry/lib/floating';
import { tv } from '@registry/lib/utils';

// The pieces of the dark label, shared by the tooltip alone and by the one a group moves.
const paint = 'rounded-lg bg-ink shadow-lg inset-shadow-[0_1px_0_oklch(1_0_0/0.14)]';
const type = 'text-caption leading-4 font-medium text-canvas';
const layout = 'inline-flex items-baseline gap-1.5 px-2 py-1';
const fade = [
	'data-entering:animate-in data-entering:fade-in-0 data-entering:animation-duration-[100ms]',
	'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:animation-duration-[80ms]'
];

/**
 * A dark label beside what it describes, lit along its top: short, never anything to press.
 * Ink on the canvas colour, so it is dark on a light page and light on a dark one.
 */
export const tooltipVariants = tv({
	slots: {
		// As wide as its words up to 256px, then it wraps: not squeezed by the edge it floats near.
		content: [
			'z-50 w-max [--panel-max-width:16rem]',
			floatingPanel,
			layout,
			type,
			paint,
			// Glass on the label alone: the one a group moves changes size every frame.
			'glass [--glass-base:var(--ink)] [--glass-rim:transparent]',
			fade
		],
		// The keys that do the same, quieter than the text.
		shortcut: 'shrink-0 font-normal text-canvas/65 tabular-nums',
		// The label of a group: the box sits where the label lands, and the paint and the words
		// inside it travel from the last control to this one.
		glide: ['z-50 flex w-max [--panel-max-width:16rem]', floatingPanel, type, fade],
		shell: 'relative isolate flex',
		surface: ['pointer-events-none absolute inset-0 -z-10', paint],
		words: layout
	}
});

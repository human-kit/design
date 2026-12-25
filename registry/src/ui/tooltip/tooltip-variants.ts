import { overlayMotion } from '@registry/lib/overlay-motion';
import { floatingPanel } from '@registry/lib/floating';
import { tv } from '@registry/lib/utils';

// The pieces of the dark label, shared by the tooltip alone and by the one a group moves.
const paint = 'rounded-lg bg-ink shadow-lg inset-shadow-[0_1px_0_oklch(1_0_0/0.14)]';
const type = 'text-caption leading-4 font-medium text-canvas';
const layout = 'inline-flex items-baseline gap-1.5 px-2 py-1';
// The label is inverted, so the page's glass values do not suit it: a light filter would lift a
// dark backdrop under its light words. It keeps most of its ink, with no edge and no sheen.
const glass =
	'glass [--glass-base:var(--ink)] [--glass-opacity:86%] [--glass-filter:blur(16px)_saturate(180%)] [--glass-rim:transparent] [--glass-edge:initial] [--glass-sheen:initial]';
const fade = [overlayMotion.tooltip];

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
			glass,
			fade
		],
		// The keys that do the same, quieter than the text.
		shortcut: 'shrink-0 font-normal text-canvas/65 tabular-nums',
		// The label of a group: the box sits where the label lands, and the paint and the words
		// inside it travel from the last control to this one.
		glide: ['z-50 flex w-max [--panel-max-width:16rem]', floatingPanel, type, fade],
		shell: 'relative isolate flex',
		surface: ['pointer-events-none absolute inset-0 -z-10', paint, glass],
		words: layout
	}
});

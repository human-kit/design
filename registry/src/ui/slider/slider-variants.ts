import { tv } from '@registry/lib/utils';

/**
 * The rail of the progress bar with the thumb of the switch on it: a 6px track, the primary
 * filling it up to the value, a white thumb floating on top. The track is a 16px strip with the
 * rail drawn in its middle, so a press anywhere near the line reaches it. The thumb grows a
 * step while it is held.
 */
export const sliderVariants = tv({
	slots: {
		root: 'flex flex-col gap-1 data-disabled:opacity-45',
		header: 'flex items-baseline justify-between gap-3',
		output: 'ms-auto shrink-0 text-body text-ink-muted tabular-nums',
		track: [
			'relative shrink-0 cursor-pointer data-disabled:cursor-not-allowed data-readonly:cursor-default',
			'before:absolute before:rounded-full before:bg-track',
			'forced-colors:forced-color-adjust-none forced-colors:before:bg-[GrayText]',
			// The thumbs travel 8px short of each end and the rail runs on to it, so a thumb at either
			// end stays inside the field, flush with its label.
			// On a touch device the track is 44px across, all of it a target, for a 24px thumb.
			'data-[orientation=horizontal]:mx-2 data-[orientation=horizontal]:h-4 touch:data-[orientation=horizontal]:mx-3 touch:data-[orientation=horizontal]:h-11',
			'touch:data-[orientation=horizontal]:before:-inset-x-3 data-[orientation=horizontal]:before:-inset-x-2 data-[orientation=horizontal]:before:top-1/2 data-[orientation=horizontal]:before:h-1.5 data-[orientation=horizontal]:before:-translate-y-1/2',
			'data-[orientation=vertical]:my-2 data-[orientation=vertical]:min-h-24 data-[orientation=vertical]:w-4 data-[orientation=vertical]:flex-1 touch:data-[orientation=vertical]:my-3 touch:data-[orientation=vertical]:w-11',
			'touch:data-[orientation=vertical]:before:-inset-y-3 data-[orientation=vertical]:before:-inset-y-2 data-[orientation=vertical]:before:left-1/2 data-[orientation=vertical]:before:w-1.5 data-[orientation=vertical]:before:-translate-x-1/2'
		],
		fill: [
			// A copy of itself 8px back covers the rail the thumb travel stops short of; at a range's
			// lower end it falls under the thumb.
			'rounded-full bg-(--fill) [--fill:var(--primary)] data-invalid:[--fill:var(--danger-solid)]',
			'forced-colors:[--fill:Highlight]',
			// An error fades in with the thumb's line. Only colour: a drag moves the fill at once.
			'transition-[background-color,box-shadow] duration-150 ease-out motion-reduce:transition-none',
			'data-[orientation=horizontal]:shadow-[-8px_0_0_var(--fill)] rtl:data-[orientation=horizontal]:shadow-[8px_0_0_var(--fill)]',
			'data-[orientation=vertical]:shadow-[0_8px_0_var(--fill)]',
			'data-[orientation=horizontal]:top-1/2 data-[orientation=horizontal]:h-1.5 data-[orientation=horizontal]:-translate-y-1/2',
			'data-[orientation=vertical]:left-1/2 data-[orientation=vertical]:w-1.5 data-[orientation=vertical]:-translate-x-1/2'
		],
		thumb: [
			'hit-area block size-4 rounded-full bg-white outline-hidden touch:size-6',
			// A line and a halo, clear until the focus or an error colours them: a shadow list of the
			// same length in every state, so nothing grows out of nothing.
			'shadow-[var(--shadow-knob),var(--shadow-field)]',
			'transition-[scale,box-shadow] duration-150 ease-out motion-reduce:transition-none',
			'data-dragging:scale-110',
			// The server does not know the page's direction: without this a thumb is off by its own
			// width in a right-to-left page until it hydrates (the library's own rule).
			'data-[orientation=horizontal]:rtl:[translate:50%_-50%]!',
			'forced-colors:bg-[CanvasText]',
			'data-focus-visible:shadow-[var(--shadow-knob),var(--shadow-focus)]',
			'data-invalid:shadow-[var(--shadow-knob),var(--shadow-invalid)]',
			'data-invalid:data-focus-visible:shadow-[var(--shadow-knob),var(--shadow-invalid-focus)]'
		],
		// A dot on the rail at each value a step lands on: faint on the rail, light on the fill.
		mark: [
			'pointer-events-none absolute size-1 rounded-full bg-ink/20 data-filled:bg-on-primary/60',
			'data-[orientation=horizontal]:top-1/2 data-[orientation=horizontal]:-translate-1/2',
			'data-[orientation=vertical]:left-1/2 data-[orientation=vertical]:-translate-x-1/2 data-[orientation=vertical]:translate-y-1/2'
		]
	}
});

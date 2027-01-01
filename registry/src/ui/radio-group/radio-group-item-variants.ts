import { tv } from '@registry/lib/utils';

export const radioVariants = tv({
	slots: {
		radio: [
			'relative inline-flex size-[calc(1rem*var(--choice-scale,1))] shrink-0 cursor-pointer items-center justify-center rounded-full outline-hidden select-none',
			// The circle is 16px, the target 24px: the band around it presses it too (WCAG 2.5.8),
			// and 44px on a touch device, where it is 17px.
			'hit-area [--hit-area-inset:-0.25rem]',
			// The ring eases under the pointer; the fill does not. The ring of a ticked box cannot be
			// eased into from an empty one's, so it swaps at once, and a fill that eased behind it
			// showed a white box in a coloured ring for a few frames.
			// Quick, since it is the answer to a touch. The line of an error takes its time to come.
			'transition-[box-shadow,scale] duration-75 motion-reduce:transition-none',
			'group-data-invalid/radio-group:[transition-duration:150ms,75ms]',
			// It gives under a press, as a button does. Not marked while read-only or off.
			'motion-safe:data-pressed:scale-90',
			// Empty, it is a field: the ring of an input, darker under the pointer. Chosen, it is
			// the primary colour, as a ticked checkbox is.
			'bg-surface shadow-mark hover:shadow-mark-hover',
			'data-checked:bg-primary data-checked:shadow-mark-on data-checked:hover:shadow-mark-on-hover',
			// The colour says the state, the halo says the focus.
			'data-focus-visible:shadow-focus',
			// The error is a red line laid over the edge, there and clear until it applies: only its
			// colour moves.
			'ring-1 ring-transparent group-data-invalid/radio-group:ring-danger-solid',
			'group-data-invalid/radio-group:data-focus-visible:shadow-invalid-focus group-data-invalid/radio-group:data-focus-visible:hover:shadow-invalid-focus',
			'data-disabled:cursor-not-allowed data-disabled:opacity-45',
			// Read-only keeps its answer and its focus, and stops looking pressable.
			'group-data-readonly/radio-group:cursor-default group-data-readonly/radio-group:hover:shadow-mark',
			'group-data-readonly/radio-group:data-checked:hover:shadow-mark-on'
		],
		dot: 'pointer-events-none size-[round(calc(0.375rem*var(--choice-scale,1)),1px)] rounded-full bg-on-primary'
	}
});

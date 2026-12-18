import { tv } from '@registry/lib/utils';

export const checkboxVariants = tv({
	slots: {
		root: [
			'group/checkbox relative inline-flex size-[calc(1rem*var(--choice-scale,1))] shrink-0 cursor-pointer items-center justify-center rounded-[calc(0.25rem*var(--choice-scale,1)*var(--corner-scale,1))] outline-hidden select-none',
			// The box is 16px, the target 24px: the band around it presses it too (WCAG 2.5.8),
			// and 44px on a touch device, where it is 17px.
			'hit-area [--hit-area-inset:-0.25rem]',
			// The ring eases under the pointer; the fill does not. The ring of a ticked box cannot be
			// eased into from an empty one's, so it swaps at once, and a fill that eased behind it
			// showed a white box in a coloured ring for a few frames.
			'transition-[box-shadow] duration-75 ease-out',
			// Empty, it is a field: the ring of an input, darker under the pointer.
			'bg-surface shadow-field hover:shadow-field-hover',
			// Ticked, it is the primary colour, since the tick is the answer it gives: flat as a filled
			// button at rest, its top edge lit under the pointer.
			'data-checked:bg-primary data-checked:text-on-primary data-checked:shadow-primary-rest data-checked:hover:shadow-primary',
			'data-indeterminate:bg-primary data-indeterminate:text-on-primary data-indeterminate:shadow-primary-rest data-indeterminate:hover:shadow-primary',
			// The colour says the state, the halo says the focus.
			'data-focus-visible:shadow-focus',
			'data-invalid:shadow-invalid data-invalid:data-focus-visible:shadow-invalid-focus',
			// A group with an error turns every box red, as it does with one alone.
			'group-data-invalid/checkbox-group:shadow-invalid group-data-invalid/checkbox-group:data-focus-visible:shadow-invalid-focus',
			// Red stays red under the pointer, as an input's ring does: the hover would wash the error out.
			'data-invalid:hover:shadow-invalid group-data-invalid/checkbox-group:hover:shadow-invalid',
			'data-invalid:data-focus-visible:hover:shadow-invalid-focus group-data-invalid/checkbox-group:data-focus-visible:hover:shadow-invalid-focus',
			'data-disabled:cursor-not-allowed data-disabled:opacity-45',
			// Read-only keeps its state and its focus, and stops looking pressable.
			'data-readonly:cursor-default data-readonly:hover:shadow-field',
			'data-readonly:data-checked:hover:shadow-primary-rest data-readonly:data-indeterminate:hover:shadow-primary-rest'
		],
		// Both marks are drawn and the state picks one, so an uncontrolled box shows the right one.
		check:
			'pointer-events-none size-[calc(0.75rem*var(--choice-scale,1))] stroke-3 group-data-indeterminate/checkbox:hidden',
		dash: 'pointer-events-none hidden size-[calc(0.75rem*var(--choice-scale,1))] stroke-3 group-data-indeterminate/checkbox:block'
	}
});

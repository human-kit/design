import { tv } from '@registry/lib/utils';

/**
 * Two panels side by side, or one over the other, and a line between them that is dragged
 * to share the space: a list and its detail. The line is a separator the keyboard moves too:
 * the arrows by 2%, Shift and an arrow by 10%, Home and End to the limits.
 */
export const resizableVariants = tv({
	slots: {
		root: 'flex min-h-0 min-w-0 data-[orientation=vertical]:flex-col',
		panel: 'min-h-0 min-w-0 overflow-hidden',
		// A 1px line with a wider strip round it to catch the pointer. It darkens under the
		// pointer and while dragged, and takes the ring's colour on focus. A finger on it drags
		// the line and nothing else: without `touch-none` the browser takes the drag to scroll.
		handle: [
			'hit-area relative z-10 shrink-0 touch-none bg-line outline-hidden transition-colors duration-150 select-none [-webkit-touch-callout:none]',
			'hover:bg-ink/25 focus-visible:bg-ring data-dragging:bg-ink/35',
			'after:absolute after:content-[""]',
			'data-[orientation=horizontal]:w-px data-[orientation=horizontal]:cursor-col-resize',
			'data-[orientation=horizontal]:after:inset-y-0 data-[orientation=horizontal]:after:-inset-x-1.5',
			'data-[orientation=vertical]:h-px data-[orientation=vertical]:cursor-row-resize',
			'data-[orientation=vertical]:after:inset-x-0 data-[orientation=vertical]:after:-inset-y-1.5'
		],
		// A finger has no cursor to find the line by: a small pill on its middle says it drags, as
		// iPadOS marks the split of two apps. Opaque, so the line does not show through it.
		grip: [
			'pointer-events-none absolute top-1/2 left-1/2 hidden -translate-1/2 rounded-full pointer-coarse:block',
			'bg-[color-mix(in_oklab,var(--color-ink)_25%,var(--color-surface))] in-data-dragging:bg-[color-mix(in_oklab,var(--color-ink)_45%,var(--color-surface))]',
			'[[data-orientation=horizontal]>&]:h-9 [[data-orientation=horizontal]>&]:w-1',
			'[[data-orientation=vertical]>&]:h-1 [[data-orientation=vertical]>&]:w-9',
			'forced-colors:bg-[CanvasText]'
		]
	}
});

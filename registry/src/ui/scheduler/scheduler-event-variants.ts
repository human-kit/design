import { tv } from '@registry/lib/utils';

/**
 * One event, in each view. In the grids it is a tinted box with the tone's stripe; a cut
 * across days or weeks squares the side it goes on past, so the parts read as one. In the
 * agenda it is a row with the tone's dot.
 */
export const schedulerEventVariants = tv({
	slots: {
		base: [
			'group/event cursor-pointer outline-hidden select-none data-editable:cursor-grab',
			'data-focus-visible:z-2 data-focus-visible:shadow-focus data-pending:opacity-60'
		],
		content: 'flex min-h-0 min-w-0',
		title: 'truncate font-medium',
		time: 'truncate tabular-nums opacity-80',
		stripe: 'absolute start-0.5 top-0.5 bottom-0.5 w-0.5 rounded-full',
		dot: 'size-1.5 shrink-0 rounded-full'
	},
	variants: {
		layout: {
			// A column of hours: the title over the time, on one line when the box is short.
			block: {
				base: 'min-h-4.5 overflow-hidden [container-type:size] touch:min-h-6',
				content:
					'h-full flex-col ps-2.5 pe-1 pt-0.5 [@container(max-width:5rem)]:ps-1.25 [@container(max-width:5rem)]:pe-0.5 [@container(max-height:2.25rem)]:flex-row [@container(max-height:2.25rem)]:items-center [@container(max-height:2.25rem)]:gap-1.5 [@container(max-height:2.25rem)]:pt-0',
				// A narrow block gives all of itself to the title: wrapped between words, a word too long
				// for the line ending in an ellipsis, and the text cut at a whole line.
				title:
					'shrink-0 [@container(max-height:2.25rem)]:shrink [@container(max-width:5rem)]:max-h-[max(1lh,round(down,100cqh_-_0.125rem,1lh))] [@container(max-width:5rem)]:whitespace-normal',
				// Beside the title only where both fit.
				time: '[@container(max-height:2.25rem)_and_(max-width:13rem)]:hidden [@container(max-width:5rem)]:hidden',
				stripe: '[@container(max-width:5rem)]:start-px'
			},
			// A bar across days: one line.
			bar: {
				// In the month a bar is positioned by its width: a side that goes on takes one more pixel
				// from the padding to reach the edge of the week.
				base: 'mx-px overflow-hidden data-continues-after:me-0 data-continues-before:ms-0 data-[view=month]:me-0 data-[view=month]:data-continues-after:box-content data-[view=month]:data-continues-after:pe-px data-[view=month]:data-continues-before:box-content data-[view=month]:data-continues-before:pe-px',
				content: 'h-full items-center gap-1.5 ps-2.5 pe-1',
				time: 'hidden'
			},
			row: {
				base: 'flex min-h-[var(--row-height,1.5rem)] items-start gap-2 py-[calc((var(--row-height,1.5rem)-var(--row-leading,1.25rem))/2)] leading-[var(--row-leading,1.25rem)] rounded-[var(--row-radius,0.5rem)] px-2 hover:bg-hover',
				// On a phone the time goes under the title: beside it, neither would fit.
				content: 'flex-1 items-baseline gap-3 max-sm:flex-col max-sm:items-stretch max-sm:gap-0',
				title: 'order-2 flex-1 max-sm:order-none',
				// On the first line of a time that wraps.
				dot: 'mt-[calc((var(--row-leading,1.25rem)-0.375rem)/2)]',
				time: 'order-1 w-48 shrink-0 text-ink-muted opacity-100 max-sm:order-none max-sm:w-full'
			}
		}
	},
	compoundVariants: [
		{
			layout: ['block', 'bar'],
			class: {
				base: [
					'rounded-[var(--control-radius-sm,0.375rem)] text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)]',
					'transition-[filter,opacity] duration-150 hover:brightness-97 motion-reduce:transition-none dark:hover:brightness-115',
					'data-dragging:opacity-40 data-preview:opacity-90 data-preview:shadow-md',
					'data-dropped:animate-in data-dropped:duration-200 data-dropped:ease-(--ease-out-strong) data-dropped:zoom-in-97 motion-reduce:data-dropped:animate-none',
					'data-invalid:bg-danger-soft! data-invalid:text-danger-ink!'
				]
			}
		},
		{
			layout: 'block',
			class: {
				base: 'data-continues-after:rounded-b-none data-continues-before:rounded-t-none'
			}
		},
		{
			layout: 'bar',
			class: {
				base: 'data-continues-after:rounded-e-none data-continues-before:rounded-s-none'
			}
		}
	]
});

import { timeline } from '@registry/lib/timeline-recipe';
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
			'data-focus-visible:z-2 data-focus-visible:shadow-focus data-pending:opacity-60',
			// Under a finger the primitive's handles reach past the edges: nothing may cut them.
			'data-handles-active:overflow-visible'
		],
		content:
			'relative flex min-h-0 min-w-0 group-data-selected/event:text-white group-data-handles-active/event:text-white',
		title: 'truncate font-medium',
		time: 'truncate tabular-nums opacity-80',
		// Selected, the stripe grows into the whole block: the tone at full strength.
		stripe:
			'absolute start-0.5 top-0.5 bottom-0.5 w-0.5 rounded-full transition-[inset-inline-start,top,bottom,width,border-radius] duration-(--duration-spring-snappy) ease-spring-snappy motion-reduce:transition-none group-data-selected/event:inset-y-0 group-data-selected/event:start-0 group-data-selected/event:block! group-data-selected/event:w-full group-data-selected/event:rounded-[inherit] group-data-handles-active/event:inset-y-0 group-data-handles-active/event:start-0 group-data-handles-active/event:block! group-data-handles-active/event:w-full group-data-handles-active/event:rounded-[inherit]',
		dot: 'size-1.5 shrink-0 rounded-full'
	},
	variants: {
		layout: {
			// A column of hours: the title over the time, on one line when the box is short.
			block: {
				// Events at the same time lie over one another: each starts further in and runs to the
				// end of its day, the last one from no further than 55%. A hairline of the surface keeps
				// their edges apart. Raised only while pressed or focused: a tap selects it where it is.
				base: [
					'min-h-4.5 overflow-hidden [container-type:size] touch:min-h-6',
					'[--scheduler-event-inset:calc(var(--scheduler-event-column)*min(55%,100%-100%/var(--scheduler-event-columns))/max(1,var(--scheduler-event-columns)-1))] [--scheduler-event-width:auto]',
					'z-[var(--scheduler-event-column)]! shadow-[0_0_0_1px_var(--surface)] active:z-20! data-focus-visible:z-20!',
					// With its handles out it comes over its neighbours, so that both can be taken. Not
					// while its detail is open: there it is only marked.
					'[&[data-handles-active]:not([data-selected])]:z-20!',
					// Its neighbours slide over when one comes or goes.
					'transition-[filter,opacity,inset-inline-start,width,top,height]! duration-(--duration-spring-default)! ease-spring-default! motion-reduce:transition-none!'
				],
				content:
					'h-full flex-col ps-2.5 pe-1 pt-0.5 [@container(max-width:5rem)]:ps-1.25 [@container(max-width:5rem)]:pe-0.5 [@container(max-width:3.5rem)]:px-0.5 [@container(max-height:2.25rem)]:flex-row [@container(max-height:2.25rem)]:items-center [@container(max-height:2.25rem)]:gap-1.5 [@container(max-height:2.25rem)]:pt-0',
				// A narrow block gives all of itself to the title: wrapped between words, a word too long
				// for the line ending in an ellipsis, and the text cut at a whole line.
				title:
					'shrink-0 [@container(max-width:5rem)]:text-[0.625rem] [@container(max-width:5rem)]:leading-3 [@container(max-width:5rem)]:tracking-tight [@container(max-height:2.25rem)]:shrink [@container(max-width:5rem)]:max-h-[max(1lh,round(down,100cqh_-_0.125rem,1lh))] [@container(max-width:5rem)]:whitespace-normal',
				// Beside the title only where both fit.
				time: '[@container(max-height:2.25rem)_and_(max-width:13rem)]:hidden [@container(max-width:5rem)]:hidden',
				stripe: '[@container(max-width:5rem)]:start-px [@container(max-width:3.5rem)]:hidden'
			},
			// A bar across days: one line.
			bar: {
				// In the month a bar is positioned by its width: a side that goes on takes one more pixel
				// from the padding to reach the edge of the week.
				base: 'mx-px overflow-hidden data-continues-after:me-0 data-continues-before:ms-0 data-[view=month]:me-0 data-[view=month]:data-continues-after:box-content data-[view=month]:data-continues-after:pe-px data-[view=month]:data-continues-before:box-content data-[view=month]:data-continues-before:pe-px',
				content: 'h-full items-center gap-1.5 ps-2.5 pe-1 max-sm:gap-0 max-sm:ps-1.5 max-sm:pe-0',
				title: 'max-sm:text-[0.625rem]',
				stripe: 'max-sm:hidden',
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
		// A phone's days side by side, as iOS draws them: a step smaller, the name down as many
		// lines as fit, the time after it if there is room, and the accent on the narrowest too.
		{
			layout: 'block',
			class: {
				content:
					'max-sm:[@container(max-width:8rem)]:flex-col! max-sm:[@container(max-width:8rem)]:items-stretch! max-sm:[@container(max-width:8rem)]:justify-start! max-sm:[@container(max-width:8rem)]:gap-0! max-sm:[@container(max-width:8rem)]:ps-1.5! max-sm:[@container(max-width:8rem)]:pe-0.5! max-sm:[@container(max-width:8rem)]:pt-0.5!',
				title:
					'max-sm:[@container(max-width:8rem)]:shrink-0! max-sm:[@container(max-width:8rem)]:whitespace-normal! max-sm:[@container(max-width:8rem)]:text-[0.6875rem]! max-sm:[@container(max-width:8rem)]:leading-[0.8125rem]! max-sm:[@container(max-width:8rem)]:tracking-tight! max-sm:[@container(max-width:8rem)]:max-h-[max(1lh,round(down,100cqh_-_0.125rem,1lh))]!',
				time: 'max-sm:[@container(max-width:8rem)]:block! max-sm:[@container(max-width:8rem)]:shrink-0! max-sm:[@container(max-width:8rem)]:text-[0.625rem]! max-sm:[@container(max-width:8rem)]:leading-[0.8125rem]!',
				stripe:
					'max-sm:[@container(max-width:8rem)]:block! max-sm:[@container(max-width:8rem)]:start-0.5!'
			}
		},
		{
			layout: ['block', 'bar'],
			class: {
				base: [
					'rounded-[var(--control-radius-sm,0.375rem)] text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)]',
					timeline.drag,
					// The preview is the slot it would take: quiet, and it glides between steps.
					'data-preview:opacity-45 data-preview:shadow-none data-preview:transition-[top,height,opacity] data-preview:duration-(--duration-spring-snappy) data-preview:ease-spring-snappy motion-reduce:data-preview:transition-none',
					// The copy under the finger: off the page, in full.
					'data-lifted:shadow-xl data-lifted:opacity-100 data-lifted:transition-none!',
					'in-data-lifting:data-preview:[&>*]:invisible in-data-lifting:data-dragging:opacity-25'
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

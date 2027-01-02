import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A chat's transcript, as Messages draws it: the user's bubbles at the end in the accent, the
 * others' grey at the start. Consecutive messages of one author stand closer and their bubbles'
 * touching corners tighten, so they read as one turn. `plain` runs an answer across the column.
 */
export const messageListVariants = tv({
	slots: {
		root: [
			'relative flex min-h-0 min-w-0 flex-col rounded-[inherit]',
			// Before the footer is measured: the height of a composer of one line.
			'has-[>[data-message-list-footer]]:[--message-list-footer:3.25rem]'
		],
		area: 'relative flex min-h-0 flex-1 flex-col rounded-[inherit]',
		// Over the scroller, under what floats on them: the date, the button and the footer.
		// The edges stand the height of the list, so that their reach follows it: about a line.
		edgeTop:
			'absolute inset-x-0 top-0 h-full [--scroll-edge-size:clamp(1.25rem,10%,2.5rem)] [--scroll-edge-wash:0.3]',
		edgeBottom:
			'absolute inset-x-0 bottom-0 h-full [--scroll-edge-size:calc(var(--message-list-footer,0px)+clamp(1.25rem,10%,2.5rem))] [--scroll-edge-wash:0.3]',
		// A message brought to the top, the anchored question too, rests below the edge and not
		// under it.
		edged: 'scroll-pt-12',
		bar: 'z-20 data-[orientation=vertical]:bottom-(--message-list-footer,0px)!',
		footer: 'absolute inset-x-0 bottom-0 z-20',
		viewport: [
			'min-h-0 flex-1 scroll-pb-(--message-list-footer,0px) rounded-[inherit] outline-hidden focus-visible:shadow-focus-inset',
			// The kit's bar takes over at hydration: hidden before it, so the text does not move.
			'[@media(scripting:enabled)]:[scrollbar-width:none]'
		],
		content:
			'overflow-x-clip px-3 pb-[calc(var(--message-list-footer,0px)+0.75rem)] [touch-action:pan-y_pinch-zoom]',
		// Only a message appended to a live list is `data-entering`, so it eases in once.
		item: [
			'group/message relative flex w-full flex-col outline-hidden',
			// The movement is `arrive`; with less motion asked for it only fades.
			'data-entering:animate-in data-entering:duration-200 motion-reduce:data-entering:fade-in'
		],
		// The bubble, with the picture of its author beside it.
		line: 'flex w-full min-w-0 items-end gap-2 group-data-own/message:justify-end',
		avatar: 'flex w-7 shrink-0 justify-center',
		indented: 'ps-9',
		// Past the end of the line, out of sight until a finger draws the messages aside. With a
		// mouse it shows beside the bubble, under the pointer or with the focus on the message.
		time: [
			'absolute start-full bottom-1.5 ms-3 w-16 text-center text-[length:var(--control-text-sm,0.75rem)] whitespace-nowrap text-ink-muted tabular-nums select-none',
			'pointer-fine:static pointer-fine:ms-0 pointer-fine:w-auto pointer-fine:shrink-0 pointer-fine:self-center pointer-fine:group-data-own/message:-order-1',
			'pointer-fine:opacity-0 pointer-fine:transition-opacity pointer-fine:duration-150 pointer-fine:group-hover/message:opacity-100',
			'pointer-fine:group-focus-within/message:opacity-100 pointer-fine:group-data-focus-visible/message:opacity-100'
		],
		dots: 'flex h-(--row-leading,1.25rem) items-center gap-1',
		dot: 'size-1.5 animate-pulse rounded-full bg-ink-muted motion-reduce:animate-none',
		header:
			'flex items-baseline gap-2 pb-1 text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)] text-ink-muted',
		body: [
			'max-w-full min-w-0 rounded-[calc(1.125rem*var(--corner-scale,1))] text-ink wrap-break-word',
			'text-[length:var(--row-text,0.8125rem)]/[var(--row-leading,1.25rem)]',
			'group-data-focus-visible/message:shadow-focus'
		],
		date: 'flex items-center gap-3 pt-4 pb-1 text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)] text-ink-muted select-none before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line',
		// Over the first message not seen yet.
		unread:
			'flex items-center gap-3 pt-4 pb-1 text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)] font-medium text-ink select-none before:h-px before:flex-1 before:bg-ink/25 after:h-px after:flex-1 after:bg-ink/25',
		// The day of the message at the top edge, floating over it once its own rule is gone.
		sticky: [
			'pointer-events-none absolute top-2 left-1/2 z-20 -translate-x-1/2 rounded-full bg-overlay/80 px-2.5 py-0.5 shadow-sm backdrop-blur-xl backdrop-saturate-150 select-none',
			'text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)] whitespace-nowrap text-ink-muted',
			// In at once, out slowly once the list is at rest.
			'transition-[opacity,visibility] duration-150 data-hidden:invisible data-hidden:opacity-0 data-hidden:duration-300 motion-reduce:transition-none'
		],
		latest: [
			'absolute bottom-[calc(var(--message-list-footer,0px)+0.5rem)] left-1/2 z-20 -translate-x-1/2 tabular-nums',
			'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-50 data-entering:slide-in-from-bottom-3',
			'data-entering:duration-(--duration-spring-throw) data-entering:ease-spring-throw',
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-75 data-exiting:duration-150 data-exiting:ease-(--ease-out-strong)',
			'motion-reduce:animate-none!'
		],
		// How many came while reading above, on the button's shoulder.
		badge: [
			'absolute -end-1 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[0.6875rem] font-semibold text-on-primary',
			'animate-in duration-(--duration-spring-throw) ease-spring-throw zoom-in-50 after:content-[attr(data-count)] motion-reduce:animate-none'
		]
	},
	variants: {
		variant: {
			// The focus ring keeps off the words, which stay in line with the column.
			plain: { body: '-mx-1.5 max-w-[calc(100%+0.75rem)] px-1.5' },
			filled: { body: 'max-w-[80%] bg-hover px-3 py-1.5 touch:px-3.5 touch:py-2' },
			accent: {
				body: 'max-w-[80%] bg-primary px-3 py-1.5 text-on-primary touch:px-3.5 touch:py-2'
			},
			outline: { body: 'max-w-[85%] bg-surface px-3 py-1.5 shadow-sm touch:py-2' }
		},
		own: { true: { item: 'items-end' }, false: { item: 'items-start' } },
		// Where the message stands in a run of one author's.
		group: {
			single: { item: 'pt-3' },
			start: { item: 'pt-3' },
			middle: { item: 'pt-0.5' },
			end: { item: 'pt-0.5' }
		}
	},
	compoundVariants: [
		// An outlined bubble draws its edge outside its box: one pixel more on each leaves the same
		// gap between them as between filled ones.
		{ variant: 'outline', group: ['middle', 'end'], class: { item: 'pt-1' } },
		// The corners between two bubbles of one run, on the author's side.
		{
			variant: ['filled', 'accent', 'outline'],
			own: true,
			group: ['middle', 'end'],
			class: { body: 'rounded-se-md' }
		},
		{
			variant: ['filled', 'accent', 'outline'],
			own: true,
			group: ['start', 'middle'],
			class: { body: 'rounded-ee-md' }
		},
		{
			variant: ['filled', 'accent', 'outline'],
			own: false,
			group: ['middle', 'end'],
			class: { body: 'rounded-ss-md' }
		},
		{
			variant: ['filled', 'accent', 'outline'],
			own: false,
			group: ['start', 'middle'],
			class: { body: 'rounded-es-md' }
		}
	],
	defaultVariants: { variant: 'plain', own: false, group: 'single' }
});

export type MessageVariant = NonNullable<VariantProps<typeof messageListVariants>['variant']>;
export type MessageGroup = NonNullable<VariantProps<typeof messageListVariants>['group']>;

/**
 * Where `items[index]` stands among its neighbours. Read from the data and not from the page, so
 * it holds while the list keeps only some messages rendered.
 */
export function messageGroup<T>(
	items: readonly T[],
	index: number,
	together: (previous: T, next: T) => boolean
): MessageGroup {
	const before = index > 0 && together(items[index - 1], items[index]);
	const after = index < items.length - 1 && together(items[index], items[index + 1]);
	if (before) return after ? 'middle' : 'end';
	return after ? 'start' : 'single';
}

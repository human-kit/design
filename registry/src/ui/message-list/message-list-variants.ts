import { tv, type VariantProps } from '@registry/lib/utils';

/**
 * A chat's transcript. A message of the user sits at the end on a grey bubble; the others'
 * run as plain text across the column, as an answer does. Consecutive messages of one author
 * stand closer and their bubbles' touching corners tighten, so they read as one turn.
 */
export const messageListVariants = tv({
	slots: {
		root: 'relative flex min-h-0 min-w-0 flex-col rounded-[inherit]',
		area: 'flex min-h-0 flex-1 flex-col rounded-[inherit]',
		viewport: [
			'min-h-0 flex-1 rounded-[inherit] outline-hidden focus-visible:shadow-focus-inset focus-visible:mask-none',
			// The kit's bar takes over at hydration: hidden before it, so the text does not move.
			'[@media(scripting:enabled)]:[scrollbar-width:none]'
		],
		content: 'px-3 pb-3',
		// Only a message appended to a live list is `data-entering`, so it eases in once.
		item: [
			'group/message flex w-full flex-col outline-hidden',
			'data-entering:animate-in data-entering:fade-in data-entering:slide-in-from-bottom-1 data-entering:duration-200 data-entering:ease-(--ease-out-strong) motion-reduce:animate-none!'
		],
		header:
			'flex items-baseline gap-2 pb-1 text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)] text-ink-muted',
		body: [
			'max-w-full min-w-0 rounded-[var(--control-radius,0.5rem)] text-ink wrap-break-word',
			'text-[length:var(--row-text,0.8125rem)]/[var(--row-leading,1.25rem)]',
			'group-data-focus-visible/message:shadow-focus'
		],
		date: 'flex items-center gap-3 pt-4 pb-1 text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)] text-ink-muted select-none before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line',
		// Over the first message not seen yet.
		unread:
			'flex items-center gap-3 pt-4 pb-1 text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)] font-medium text-ink select-none before:h-px before:flex-1 before:bg-ink/25 after:h-px after:flex-1 after:bg-ink/25',
		// The day of the message at the top edge, floating over it once its own rule is gone.
		sticky: [
			'pointer-events-none absolute top-2 left-1/2 z-2 -translate-x-1/2 rounded-full bg-overlay px-2.5 py-0.5 shadow-sm select-none',
			'text-[length:var(--control-text-sm,0.75rem)]/[var(--control-leading-sm,1.125rem)] whitespace-nowrap text-ink-muted',
			'transition-[opacity,visibility] duration-150 data-hidden:invisible data-hidden:opacity-0 motion-reduce:transition-none'
		],
		latest: [
			'absolute bottom-2 left-1/2 z-2 -translate-x-1/2 tabular-nums',
			'data-entering:animate-in data-entering:fade-in-0 data-entering:slide-in-from-bottom-1 data-entering:duration-200',
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:slide-out-to-bottom-1 data-exiting:duration-150',
			'ease-(--ease-out-strong) motion-reduce:animate-none!'
		]
	},
	variants: {
		variant: {
			// The focus ring keeps off the words, which stay in line with the column.
			plain: { body: '-mx-1.5 max-w-[calc(100%+0.75rem)] px-1.5' },
			filled: { body: 'max-w-[85%] bg-hover px-3 py-1.5 touch:py-2' },
			outline: { body: 'max-w-[85%] bg-surface px-3 py-1.5 shadow-sm touch:py-2' }
		},
		own: { true: { item: 'items-end' }, false: { item: 'items-start' } },
		// Where the message stands in a run of one author's.
		group: {
			single: { item: 'pt-3' },
			start: { item: 'pt-3' },
			middle: { item: 'pt-0.5' },
			end: { item: 'pt-0.5' }
		},
		fade: {
			// The list counts its scroll from the end, so the edges come from the area's variables.
			true: {
				viewport:
					'mask-[linear-gradient(to_bottom,transparent,black_min(var(--scroll-area-overflow-y-start,0px),1.5rem),black_calc(100%_-_min(var(--scroll-area-overflow-y-end,0px),1.5rem)),transparent)]'
			},
			false: {}
		}
	},
	compoundVariants: [
		// An outlined bubble draws its edge outside its box: one pixel more on each leaves the same
		// gap between them as between filled ones.
		{ variant: 'outline', group: ['middle', 'end'], class: { item: 'pt-1' } },
		// The corners between two bubbles of one run, on the author's side.
		{
			variant: ['filled', 'outline'],
			own: true,
			group: ['middle', 'end'],
			class: { body: 'rounded-se-sm' }
		},
		{
			variant: ['filled', 'outline'],
			own: true,
			group: ['start', 'middle'],
			class: { body: 'rounded-ee-sm' }
		},
		{
			variant: ['filled', 'outline'],
			own: false,
			group: ['middle', 'end'],
			class: { body: 'rounded-ss-sm' }
		},
		{
			variant: ['filled', 'outline'],
			own: false,
			group: ['start', 'middle'],
			class: { body: 'rounded-es-sm' }
		}
	],
	defaultVariants: { variant: 'plain', own: false, group: 'single', fade: false }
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

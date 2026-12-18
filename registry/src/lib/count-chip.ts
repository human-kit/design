import { density } from '@registry/lib/density';

/**
 * The count in a pill at the end of a header: the transfer list's sides and the Kanban's columns.
 * A number holds the same room on both sides of it, and a round end follows any corner.
 *
 * Its parts are laid in a row and never wrap. A count that gains a limit ("1" turning "1 / 2")
 * puts the limit in a part of its own: a Morph grows that part out of nothing, and the pill
 * widens with it frame by frame, its number in place. One text that changed whole was held at
 * the old width while its box eased: the words broke onto a second line and sprang back.
 *
 * Written out whole, as Tailwind finds a class only as it reads in the source.
 */
export const countChip = [
	'inline-flex shrink-0 items-center justify-center gap-[0.25em] rounded-full bg-ink/5 px-1.5 whitespace-nowrap text-ink-muted tabular-nums',
	density.text.caption,
	'h-[calc(var(--caption-leading,1rem)+0.25rem)] min-w-[calc(var(--caption-leading,1rem)+0.25rem)]'
];

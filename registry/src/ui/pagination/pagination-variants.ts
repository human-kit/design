import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * The pages of a long list, under it: the first and the last always, the current one with a
 * page on each side, and an ellipsis for what is skipped. Seven places at most, so the row
 * keeps its width as the page moves. The current page wears the kit's neutral selection.
 */
export const paginationVariants = tv({
	slots: {
		// On a touch device the places are 36px squares, a nav item's height and not a button's 40:
		// nine of them, the arrows and their gaps included, take 340px of the 358 of a phone's
		// column. The buttons read their height from the control's, thus it is set here.
		// Where the row has less room than it wants (a phone's column beside a spinner) the places
		// narrow, down to three quarters of a square, so the row fits rather than pushing the page
		// sideways; the arrows keep their square.
		root: 'flex w-fit max-w-full min-w-0 items-center gap-0.5 touch:[--control-height:var(--nav-height,2.25rem)]',
		list: 'flex min-w-0 items-center gap-0.5',
		// Each place wants a square and gives way to a narrower one; it never gets narrower than its
		// number, so a page of three digits keeps it whole.
		// A width and not a basis: a row as wide as its content measures the places by their width,
		// and a basis left them three quarters of a square even with room to spare.
		place: 'flex w-[var(--control-height,1.625rem)] min-w-fit shrink',
		page: 'w-full min-w-[calc(var(--control-height,1.625rem)*0.75)] px-1 tabular-nums aria-[current=page]:bg-hover aria-[current=page]:font-medium aria-[current=page]:text-ink',
		ellipsis: `h-[var(--control-height,1.625rem)] w-full min-w-[calc(var(--control-height,1.625rem)*0.75)] grid place-items-center text-ink-subtle ${density.icons.sm}`,
		step: 'rtl:[&_svg]:-scale-x-100'
	}
});

type Place = number | 'gap-start' | 'gap-end';

/** The places to show: never more than 5 + 2 × siblings, so the row does not jump. */
export function paginationRange(page: number, count: number, siblings = 1): Place[] {
	const slots = 5 + siblings * 2;
	if (count <= slots) return Array.from({ length: count }, (_, i) => i + 1);
	const run = (from: number, to: number) =>
		Array.from({ length: to - from + 1 }, (_, i) => from + i);
	// Near an end, the run reaches it and only the far side has a gap.
	const edge = slots - 2;
	if (page <= edge - siblings) return [...run(1, edge), 'gap-end', count];
	if (page >= count - edge + 1 + siblings) return [1, 'gap-start', ...run(count - edge + 1, count)];
	return [1, 'gap-start', ...run(page - siblings, page + siblings), 'gap-end', count];
}

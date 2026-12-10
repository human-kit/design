import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * The pages of a long list, under it: the first and the last always, the current one with a
 * page on each side, and an ellipsis for what is skipped. Seven places at most, so the row
 * keeps its width as the page moves. The current page wears the kit's neutral selection.
 */
export const paginationVariants = tv({
	slots: {
		// On a touch device the places are 40px tall but 36 wide and touch each other: nine of
		// them, the arrows included, still fit the 358px of a phone's column.
		root: 'flex w-fit items-center gap-0.5 touch:gap-0',
		list: 'flex items-center gap-0.5 touch:gap-0',
		// As wide as a square button, and wider for a number of three digits.
		page: `${density.minWidth} w-auto px-1 tabular-nums aria-[current=page]:bg-hover aria-[current=page]:font-medium aria-[current=page]:text-ink touch:min-w-9`,
		ellipsis: `${density.square.default} grid place-items-center text-ink-subtle ${density.icons.sm} touch:w-9`,
		step: 'rtl:[&_svg]:-scale-x-100 touch:w-9'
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

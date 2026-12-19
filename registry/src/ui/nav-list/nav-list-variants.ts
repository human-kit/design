import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * The links of a sidebar: rows as tall as a button, an icon, the name and maybe a count; the
 * page you are on in the kit's neutral selection. Groups take a quiet heading.
 */
export const navListVariants = tv({
	slots: {
		root: 'flex flex-col gap-4 text-body',
		group: 'flex flex-col gap-px',
		// In a folded sidebar the names leave the eye but stay for a screen reader. They fade where
		// they stand, and a heading closes its row, in step with the sidebar's width: taken out at
		// once, the names blinked off and the rows under a heading jumped up by its height.
		heading: [
			'flex h-6.5 items-center font-medium text-ink-subtle',
			'transition-[height,opacity] duration-200 ease-out motion-reduce:transition-none',
			'group-data-[collapsed=true]/sidebar:h-0 group-data-[collapsed=true]/sidebar:overflow-hidden group-data-[collapsed=true]/sidebar:opacity-0',
			density.px.default,
			density.text.meta
		],
		item: [
			density.nav,
			density.text.row,
			density.rowGap,
			density.radius,
			density.px.default,
			'flex w-full min-w-0 cursor-pointer items-center text-start text-ink-muted outline-hidden',
			// In the rail the icon sits in the middle of its row and the faded count is cut at the
			// row's edge. The side room eases there with the ink: a touch row keeps more room than
			// the rail has. The rail is the sidebar's 3rem, less its 0.5rem of room on each side and
			// its 1px rule; a length and not a share of the row, which is still wide as it folds.
			'[transition-property:color,fill,stroke,padding] motion-reduce:transition-none',
			'group-data-[collapsed=true]/sidebar:overflow-hidden group-data-[collapsed=true]/sidebar:ps-[calc((2rem-1px-var(--icon-size,1rem))/2)]',
			'transition-ink hover:bg-hover hover:text-ink focus-visible:shadow-focus',
			'aria-[current=page]:bg-hover aria-[current=page]:font-medium aria-[current=page]:text-ink',
			density.icons.default,
			'[&_svg]:shrink-0 [&_svg]:text-ink-subtle aria-[current=page]:[&_svg]:text-ink'
		],
		label: [
			'min-w-0 flex-1 truncate',
			'transition-opacity duration-200 ease-out motion-reduce:transition-none',
			'group-data-[collapsed=true]/sidebar:opacity-0'
		],
		count: [
			'shrink-0 text-ink-subtle tabular-nums',
			'transition-[opacity,visibility] duration-200 ease-out motion-reduce:transition-none',
			'group-data-[collapsed=true]/sidebar:invisible group-data-[collapsed=true]/sidebar:opacity-0',
			density.text.meta
		]
	}
});

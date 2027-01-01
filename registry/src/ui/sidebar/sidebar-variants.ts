import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';

/**
 * The app's column of navigation, at the left of every screen: a head with the product or
 * the clinic, the links in groups, and a foot for the account. It folds to a rail of icons;
 * the parts inside read that through the `sidebar` group, and the links' names stay there for
 * a screen reader.
 *
 * A link is a row as tall as a button, with an icon, the name and maybe a count; the page you
 * are on in the kit's neutral selection. Groups take a quiet heading.
 */
export const sidebarVariants = tv({
	slots: {
		root: [
			'group/sidebar flex h-full shrink-0 flex-col gap-2 overflow-hidden border-e border-line bg-surface p-2',
			'w-60 transition-[width] duration-200 ease-out motion-reduce:transition-none',
			'data-[collapsed=true]:w-12'
		],
		// Folding moves nothing at once: the head's own room eases with the width, so the button
		// rides the edge in and lands centred in the rail (the rail less the button, halved), and
		// the brand fades where it stands, then leaves the page for a screen reader too.
		header: [
			'flex h-[max(2rem,var(--nav-height,1.625rem))] shrink-0 items-center gap-2 ps-[calc(var(--control-px,0.5rem)-2px)]',
			'transition-[padding,gap] duration-200 ease-out motion-reduce:transition-none',
			'group-data-[collapsed=true]/sidebar:gap-0 group-data-[collapsed=true]/sidebar:ps-0',
			'group-data-[collapsed=true]/sidebar:pe-[calc((100%-var(--control-height-sm,1.5rem))/2)]'
		],
		brand: [
			'flex min-w-0 flex-1 items-center gap-2 truncate font-medium text-ink',
			'transition-[opacity,visibility] duration-200 ease-out motion-reduce:transition-none',
			'group-data-[collapsed=true]/sidebar:invisible group-data-[collapsed=true]/sidebar:opacity-0'
		],
		// 4px of room round the links, so a focus ring is not cut by the scrolling edge.
		content: '-mx-1 flex min-h-0 flex-1 flex-col px-1 py-0.5',
		footer: 'flex shrink-0 flex-col gap-1 border-t border-line pt-2',
		nav: 'flex flex-col gap-4 text-body',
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
			'flex w-full min-w-0 cursor-pointer items-center text-start text-ink outline-hidden',
			// In the rail the icon sits in the middle of its row and the faded count is cut at the
			// row's edge. The side room eases there with the ink: a touch row keeps more room than
			// the rail has. The rail is the sidebar's 3rem, less its 0.5rem of room on each side and
			// its 1px rule; a length and not a share of the row, which is still wide as it folds.
			'[transition-property:color,fill,stroke,padding] motion-reduce:transition-none',
			'group-data-[collapsed=true]/sidebar:overflow-hidden group-data-[collapsed=true]/sidebar:ps-[calc((2rem-1px-var(--icon-size,1rem))/2)]',
			'transition-ink hover:bg-hover focus-visible:shadow-focus',
			'aria-[current=page]:bg-hover aria-[current=page]:font-medium',
			density.icons.default,
			'[&_svg]:shrink-0 [&_svg]:text-ink-muted aria-[current=page]:[&_svg]:text-ink'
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

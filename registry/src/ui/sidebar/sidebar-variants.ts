import { tv } from '@registry/lib/utils';

/**
 * The app's column of navigation, at the left of every screen: a head with the product or
 * the clinic, the links (a Nav List), and a foot for the account. It folds to a rail of
 * icons; the parts inside read that through the `sidebar` group, and a Nav List's names
 * stay there for a screen reader.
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
		footer: 'flex shrink-0 flex-col gap-1 border-t border-line pt-2'
	}
});

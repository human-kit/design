/**
 * The pages of a menu's action sheet: the root's rows and each open submenu, pushed and popped
 * as on a phone's navigation, on one sheet with one surface.
 *
 * - The sheet's height is laid out once, as a page starts to move. What travels is a `translate`
 *   of everything that hangs from its top edge: the surface, the pages and the top of the shadow.
 *   The bottom edge never moves.
 * - A page slides in from the trailing edge, its rows fading in. The rows of the one under it
 *   fade out as they shift away, gone before the new ones reach them, so neither needs a fill of its
 *   own and no edge cuts their text. A submenu's bar stays in place and crossfades.
 * - The page that travels is there well before the sheet stops.
 * - Each move ends on the style it rests with: nothing is undone once it arrives.
 */

/** The clocks of a push and of its Back, in ms. */
export const pageTiming = {
	/** The sheet's height, the rows that shift and the submenu's presence. */
	duration: 250,
	easing: 'cubic-bezier(0.32, 0.72, 0, 1)',
	/** The page coming in or going out, and its bar. */
	travel: 150,
	/** The rows that leave, and those that come in. */
	leave: { duration: 69.4, easing: 'linear' },
	arrive: { duration: 70.8, easing: 'cubic-bezier(0.33, 0.2, 0.4, 1)' },
	/** A bar coming in waits for the rows that leave from under it. */
	bar: { delay: 41.7, duration: 97.2 },
	/** The one fade left with reduced motion. */
	reduced: 104.2
};

/**
 * The curves of rows that shift under another page, and back from under it: barely off their place
 * while they can be read, so the card's edge never cuts their text.
 */
const UNDER = 'cubic-bezier(0.45, 0, 0.55, 1)';
const UNCOVERED = 'cubic-bezier(0, 1, 0, 1)';
/** How far the rows of a covered page shift, in per cent of their width. */
const SHIFT = 30;
/** A move from rest begins a frame in, so the first frame painted after the tap already shows it. */
const HEAD_START = 16;

type Style = { translate?: string; opacity?: string };

/** What an element is drawn with now, mid-move included. Read before any write. */
function drawn(element: HTMLElement) {
	const style = getComputedStyle(element);
	return {
		translate: style.translate === 'none' ? '0px' : style.translate,
		opacity: style.opacity
	};
}

/**
 * Ends the moves under way. All at once: `getAnimations` brings the styles up to date, and asked
 * between two writes it would do so for each.
 */
function stop(sheet: HTMLElement) {
	const moving = sheet.getAnimations({ subtree: true }).filter(({ id }) => id === 'menu-page');
	for (const motion of moving) motion.cancel();
	return moving.length > 0;
}

/** Puts `element` where it rests and draws the way there from `from`. */
function move(
	element: HTMLElement,
	from: Style,
	to: Style,
	timing: KeyframeAnimationOptions | null
) {
	Object.assign(element.style, to);
	if (timing) element.animate([from, to], timing);
}

const part = (from: Element, name: string) =>
	from.querySelector<HTMLElement>(`[data-menu-${name}]`)!;

/** A page's box, its rows, and a submenu's bar among them. */
function parts(page: HTMLElement) {
	return {
		page,
		body: part(page, 'body'),
		bar: page.querySelector<HTMLElement>('[data-menu-bar]')
	};
}

/** `share` of the width, in per cent, sideways. */
const across = (share: number) => `${share}% 0px`;

/** `translate` that undoes those of a page and its rows. */
function undo(page: string, body: string) {
	const [a = '0px'] = page.split(' ');
	const [b = '0px'] = body.split(' ');
	return `calc(0px - (${a}) - (${b})) 0px`;
}

export function createPages() {
	/** The root's `role="menu"`: the sheet. */
	let panel: HTMLElement | null = null;
	/** The submenus open now, the deepest last. */
	let open: HTMLElement[] = [];

	const card = () => panel!.querySelector<HTMLElement>(':scope > [data-menu-card]')!;
	const pageOf = (node: HTMLElement) =>
		node.querySelector<HTMLElement>(':scope > [data-menu-page]')!;
	const rootPage = () => part(card(), 'page');

	/** A page under another keeps its height, whatever the sheet does: its rows are not cut. */
	function freeze(page: HTMLElement, height: number) {
		page.style.height = `${height}px`;
		page.style.flex = 'none';
		page.style.bottom = 'auto';
	}

	/** The page in front is as tall as the sheet allows; a submenu's scrolls within it. */
	function release(page: HTMLElement) {
		page.style.height = page.style.flex = '';
		page.style.bottom = page === rootPage() ? '' : '0px';
	}

	/** Back to the resting sheet, as it opens. */
	function reset(node: HTMLElement) {
		panel = node;
		open = [];
		const sheet = card();
		stop(sheet);
		sheet.style.height = '';
		const root = parts(rootPage());
		root.page.style.translate = root.body.style.translate = root.body.style.opacity = '';
		root.body.style.pointerEvents = '';
		for (const bar of sheet.querySelectorAll<HTMLElement>('[data-menu-bar]')) {
			bar.style.translate = '';
		}
		root.page.style.height = root.page.style.flex = '';
		part(sheet, 'mover').style.translate = part(sheet, 'lid').style.translate = '';
		panel.removeAttribute('data-covered');
	}

	function show(node: HTMLElement) {
		if (!panel || open.includes(node)) return;
		open.push(node);
		run(node, null);
	}

	function hide(node: HTMLElement) {
		if (!panel || !open.includes(node)) return;
		open = open.filter((other) => other !== node);
		run(null, node);
	}

	/** Takes every page from where it is drawn to where `open` puts it. */
	function run(entering: HTMLElement | null, leaving: HTMLElement | null) {
		// Nothing moves on a sheet on its way out: it leaves with what it shows.
		if (!panel || panel.closest('[data-exiting]')) return;
		const sheet = card();
		const mover = part(sheet, 'mover');
		const lid = part(sheet, 'lid');
		const root = rootPage();
		const pages = [root, ...open.map(pageOf)];
		const top = pages[pages.length - 1]!;
		const under = pages.slice(0, -1);
		const gone = leaving ? pageOf(leaving) : null;
		const arriving = entering ? pageOf(entering) : null;
		const side = getComputedStyle(sheet).direction === 'rtl' ? -1 : 1;
		const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		// Every read, before any write: the page is laid out once.
		const drop = parseFloat(drawn(mover).translate.split(' ')[1] ?? '0');
		const before = sheet.offsetHeight - drop;
		const room = sheet.closest<HTMLElement>('[data-drawer-content]')!;
		const limit =
			parseFloat(getComputedStyle(room).maxHeight) - (panel.offsetHeight - sheet.offsetHeight);
		// A page not yet on the sheet is as tall as its rows ask.
		const natural = top === root ? 0 : top === arriving ? top.offsetHeight : rows(top);
		// The pages under, and the one on its way out, stay as tall as they are.
		const kept = gone ? [...under, gone] : under;
		const heights = kept.map((page) => page.offsetHeight);
		const starts = [...pages, ...(gone ? [gone] : [])].map((page) => {
			const { body, bar } = parts(page);
			return {
				page: drawn(page),
				body: drawn(body),
				bar: bar && { translate: drawn(bar).translate }
			};
		});

		// Turned round mid-way, it carries on from the frame it is on, with no head start.
		const delay = stop(sheet) ? 0 : -HEAD_START;
		const { duration, easing, travel, leave, arrive } = pageTiming;
		const timing = reduced ? null : { duration, easing, delay, id: 'menu-page' };
		// The page coming in or going out, and its bar, which undoes its slide.
		const travelling = timing && { ...timing, duration: travel };
		// The sheet's height, once. The CSS keeps it within the screen from here on.
		kept.forEach((page, index) => freeze(page, heights[index]!));
		release(top);
		sheet.style.height = top === root ? '' : `${natural}px`;
		const after = top === root ? sheet.offsetHeight : Math.min(natural, limit || Infinity);
		// The shadow is cut across at a line both of its halves cover. Set on the two clips alone: a
		// variable on the card would restyle every row in it.
		const split = `${Math.round(Math.min(before, after) / 2)}px`;
		for (const half of sheet.querySelectorAll<HTMLElement>(':scope > [data-menu-half]')) {
			half.style.setProperty('--split', split);
		}

		for (const element of [mover, lid]) {
			move(element, { translate: `0px ${after - before}px` }, { translate: '0px 0px' }, timing);
		}

		[...pages, ...(gone ? [gone] : [])].forEach((page, index) => {
			const { body, bar } = parts(page);
			const covered = index < pages.length - 1;
			const away = page === gone;
			const travels = away || page === arriving;
			// Covered rows ride the sheet under a resting mouse: hovering one would close the page.
			body.style.pointerEvents = covered ? 'none' : '';
			const to = {
				page: away ? across(100 * side) : '0px 0px',
				body: covered ? across(-SHIFT * side) : '0px 0px',
				opacity: covered || away ? '0' : '1'
			};
			let from = starts[index]!;
			if (page === arriving) {
				const x = `${100 * side}%`;
				from = {
					page: { translate: `${x} 0px`, opacity: '1' },
					body: { translate: '0px', opacity: '0' },
					bar: bar && { translate: undo(x, '0px') }
				};
			}
			const slide = travels ? travelling : timing;
			move(page, { translate: from.page.translate }, { translate: to.page }, slide);

			const uncovered = !covered && !away && from.body.translate !== '0px';
			const curve = covered ? UNDER : uncovered ? UNCOVERED : easing;
			const shifting = timing && { ...timing, easing: curve };
			move(body, { translate: from.body.translate }, { translate: to.body }, shifting);
			// The fades keep clocks of their own: the slide's curve would spend them at once.
			body.style.opacity = to.opacity;
			if (timing && from.body.opacity !== to.opacity) {
				body.animate([{ opacity: from.body.opacity }, { opacity: to.opacity }], {
					...(covered || away ? leave : arrive),
					delay,
					fill: 'backwards',
					id: 'menu-page'
				});
			}

			if (bar) {
				const rest = { translate: undo(to.page, to.body) };
				move(bar, from.bar!, rest, travels ? travelling : shifting);
				if (timing && !covered && !away && from.body.opacity !== '1') {
					bar.animate([{ opacity: 0 }, { opacity: 1 }], {
						duration: pageTiming.bar.duration,
						delay: pageTiming.bar.delay + delay,
						fill: 'backwards',
						id: 'menu-page'
					});
				}
			}
			// With less motion the pages change places at once, and the one shown fades in.
			if (reduced && page === top) {
				body.animate([{ opacity: 0 }, { opacity: 1 }], { duration: pageTiming.reduced });
			}
		});
	}

	/** A page back in front after being under another: what its rows ask. */
	function rows(page: HTMLElement) {
		const bar = page.querySelector<HTMLElement>('[data-menu-bar]');
		const list = page.querySelector<HTMLElement>('[data-menu-rows]');
		// Rows that run under their bar are padded by its height, and pulled up as much.
		const pulled = parseFloat(list?.style.marginTop || '0');
		return (bar?.offsetHeight ?? 0) + (list?.scrollHeight ?? 0) + pulled;
	}

	return { reset, show, hide };
}

export type Pages = ReturnType<typeof createPages>;

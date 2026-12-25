/**
 * Preview only, until one is chosen: what a push does inside the sheet. `<html data-menu-inside>`
 * picks it; without it, `fade`.
 */

/** Where a page's box and its rows stand, and how much of the rows is seen. */
type Stand = { page: string; body: string; opacity: number };

/** A fade with its own clock, in ms: the slide's curve would spend it in the first frames. */
type Fade = { delay: number; duration: number; easing: string };

export type Inside = {
	/** A page under another, and one on its way out. */
	under: Stand;
	away: Stand;
	/** The rows of a page as it comes in. */
	from: number;
	/** Fades apart from the slide; without them the opacity moves with it. */
	fades: { out: Fade; in: Fade } | null;
	/** The page arrives from wherever the one under it is, as its edge cuts that one. */
	joined: boolean;
	/** The Back and the title stay where they are and crossfade, instead of sliding. */
	bar: boolean;
	/**
	 * The curves of rows that shift under another page, going and coming back, when they are not the
	 * slide's: the rows are barely off their place while they can be read, so the card's edge never
	 * cuts their text.
	 */
	shift: { under: string; back: string } | null;
	/** The shade by the leading edge. */
	edge: boolean;
};

const LEAVE = 'cubic-bezier(0.25, 0.5, 0.5, 1)';
const ARRIVE = 'cubic-bezier(0.33, 0.2, 0.4, 1)';

/** `share` of the width, in per cent, towards the end of the line. */
const share = (value: number) => (side: number) => `${value * side}% 0px`;
const pixels = (value: number) => (side: number) => `${value * side}px 0px`;

type Kind = Omit<Inside, 'under' | 'away'> & {
	under: [page: (side: number) => string, body: (side: number) => string, opacity: number];
	away: [page: (side: number) => string, body: (side: number) => string, opacity: number];
};

/** How far the pages of `short` travel, in px. */
const SHORT = 40;

const kinds: Record<string, Kind> = {
	cut: {
		under: [share(-100), share(70), 0.4],
		away: [share(100), share(0), 1],
		from: 1,
		fades: null,
		joined: true,
		bar: false,
		shift: null,
		edge: true
	},
	fade: {
		under: [share(0), share(-30), 0],
		away: [share(100), share(0), 0],
		from: 0,
		fades: {
			out: { delay: 0, duration: 100, easing: 'linear' },
			in: { delay: 30, duration: 170, easing: ARRIVE }
		},
		joined: false,
		bar: true,
		shift: { under: 'cubic-bezier(0.45, 0, 0.55, 1)', back: 'cubic-bezier(0, 1, 0, 1)' },
		edge: false
	},
	short: {
		under: [share(0), pixels(-SHORT), 0],
		away: [pixels(SHORT), share(0), 0],
		from: 0,
		fades: {
			out: { delay: 0, duration: 80, easing: 'linear' },
			in: { delay: 40, duration: 170, easing: ARRIVE }
		},
		joined: false,
		bar: true,
		shift: { under: 'cubic-bezier(0.45, 0, 0.55, 1)', back: 'cubic-bezier(0, 1, 0, 1)' },
		edge: false
	},
	soft: {
		// The box travels 40px more than the sheet, for the soft edge: its rows make them up.
		under: [share(-100), (side) => `calc(${70 * side}% + ${40 * side}px) 0px`, 0.15],
		away: [share(100), share(0), 0.15],
		from: 0.3,
		fades: {
			out: { delay: 0, duration: 220, easing: LEAVE },
			in: { delay: 0, duration: 200, easing: ARRIVE }
		},
		joined: true,
		bar: false,
		shift: null,
		edge: false
	}
};

/** Preview only: how long a push takes, in ms. `<html data-menu-speed>` picks it. */
export const speed = () => Number(document.documentElement.dataset.menuSpeed) || 250;

/**
 * Preview only: how the rows of `fade` come in. `<html data-menu-rows>` picks it: `slide`, on the
 * sheet's clock from its far side; `quick`, the same way on a shorter clock; `near`, that clock
 * from a few px away.
 */
const rows = () => document.documentElement.dataset.menuRows ?? 'quick';
const QUICK = 0.6;
const NEAR = 48;

/** The share of the push that a page coming in or going out takes. */
export const rowsShare = (kind: Inside) => (kind.bar && rows() !== 'slide' ? QUICK : 1);

/** The fades were drawn for a push of 360ms: they keep their share of it. */
const paced = (fade: Fade): Fade => {
	const share = speed() / 360;
	return { ...fade, delay: fade.delay * share, duration: fade.duration * share };
};

/** Quick rows are seen from the first frame, and whole well before the sheet stops. */
const arrival = (fade: Fade): Fade => {
	const own = paced(fade);
	return rows() === 'slide' ? own : { ...own, delay: 0, duration: own.duration * QUICK };
};

/** The kind asked for, mirrored for `side` -1. */
export function inside(side: number): Inside {
	const name = document.documentElement.dataset.menuInside ?? 'fade';
	const base = kinds[name] ?? kinds.fade!;
	const near = name === 'fade' && rows() === 'near';
	const kind: Kind = near ? { ...base, away: [pixels(NEAR), share(0), 0] } : base;
	const stand = ([page, body, opacity]: Kind['under']): Stand => ({
		page: page(side),
		body: body(side),
		opacity
	});
	const fades = kind.fades && { out: paced(kind.fades.out), in: arrival(kind.fades.in) };
	return { ...kind, fades, under: stand(kind.under), away: stand(kind.away) };
}

/** `translate` that undoes those of a page and its rows. */
export function undo(page: string, body: string) {
	const [a = '0px'] = page.split(' ');
	const [b = '0px'] = body.split(' ');
	return `calc(0px - (${a}) - (${b})) 0px`;
}

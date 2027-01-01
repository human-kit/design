/** Default duration (ms) and curve: 200ms on a strong ease-out, a light blur clearing. */
export const MORPH_DURATION = 200;
export const MORPH_EASING = 'cubic-bezier(0.23, 1, 0.32, 1)';

export type MorphOptions = {
	/** Duration of the morph, in milliseconds. */
	duration?: number;
	/** CSS easing function for the morph. */
	easing?: string;
};

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The parts a morph moves. Not a copy on its way out, and nothing in an unseen inert subtree:
 * that is a component's own measuring copy (Overflow Row's mirror), whose sizes the component
 * reads on every frame. Grown or shrunk by the morph, it fed the row widths from the middle of
 * the animation, and items and the count came and went before settling. A visible disabled control
 * that sets `inert` without `aria-hidden="true"` (Calendar) stays part of the morph.
 */
const PARTS =
	':not([data-leaving]):not([inert][aria-hidden="true"]):not([inert][aria-hidden="true"] *)';

/**
 * The morphs still playing, scoped per container. A change that comes while they play (a size
 * picked back before the last one settled) has to measure where its layout lands without them: a
 * morph holds the box at its own sizes, so the new size read the same as the old, nothing eased,
 * and the box snapped to it when the old morph ended. `play` stops that container's running morphs
 * once the snapshot has taken where they stood, leaving other morph containers on the page alone.
 */
const playingByContainer = new WeakMap<HTMLElement, Set<Animation>>();

/** Longer than this between the change and its first frame, a morph starts over. */
const LATE = 50;

type Runner = {
	timing: KeyframeAnimationOptions;
	run: (
		element: Element,
		frames: Keyframe[] | PropertyIndexedKeyframes,
		options?: KeyframeAnimationOptions
	) => Animation;
	startOnFirstFrame: () => void;
};

function stopPlaying(container: HTMLElement) {
	const set = playingByContainer.get(container);
	if (!set) return;
	for (const animation of set) animation.cancel();
	set.clear();
}

function createRunner(container: HTMLElement, options?: MorphOptions): Runner {
	const timing: KeyframeAnimationOptions = {
		duration: options?.duration ?? MORPH_DURATION,
		easing: options?.easing ?? MORPH_EASING
	};
	let set = playingByContainer.get(container);
	if (!set) {
		set = new Set();
		playingByContainer.set(container, set);
	}
	const playing = set;
	let batch: Animation[] = [];

	return {
		timing,
		run(element, frames, overrides) {
			const animation = element.animate(frames, overrides ?? timing);
			batch.push(animation);
			playing.add(animation);
			const done = () => playing.delete(animation);
			animation.finished.then(done, done);
			return animation;
		},
		startOnFirstFrame() {
			const started = batch;
			batch = [];
			if (started.length === 0) return;
			// A change is drawn in the same task as the work it set off, and at a slow CPU that
			// task can outlast much of the duration before a frame is painted: restart on the first
			// painted frame so all of it is seen and its parts stay in step.
			requestAnimationFrame(() => {
				for (const animation of started) {
					const time = Number(animation.currentTime ?? 0);
					if (animation.playState === 'running' && time > LATE) animation.currentTime = 0;
				}
			});
		}
	};
}

type BorderSide = { width: string; style: string; color: string };
type Borders = {
	Top: BorderSide;
	Right: BorderSide;
	Bottom: BorderSide;
	Left: BorderSide;
};
const SIDES = ['Top', 'Right', 'Bottom', 'Left'] as const;

type Look = {
	fontSize: string;
	paddingTop: string;
	paddingRight: string;
	paddingBottom: string;
	paddingLeft: string;
	borderTopLeftRadius: string;
	borderTopRightRadius: string;
	borderBottomRightRadius: string;
	borderBottomLeftRadius: string;
};
const LOOK_KEYS = [
	'fontSize',
	'paddingTop',
	'paddingRight',
	'paddingBottom',
	'paddingLeft',
	'borderTopLeftRadius',
	'borderTopRightRadius',
	'borderBottomRightRadius',
	'borderBottomLeftRadius'
] as const;

type Paint = {
	backgroundColor: string;
	color: string;
	boxShadow: string;
	opacity: string;
	stroke: string;
	fill: string;
	borders: Borders;
};

type Place = {
	parent: Element;
	/** Nearest ancestor that draws a box (walking past `display: contents` wrappers). */
	parentBox: Element | null;
	after: ChildNode[];
	display: string;
	floats: boolean;
	boxed: boolean;
	width: number;
	height: number;
	/** Its type, its padding and its corners, which a size or variant changes with the box. */
	look: Look;
	/** Its surface, ink, shadow, borders and opacity, which a variant or tone changes in place. */
	paint: Paint;
	/** How far it showed: a part caught in its own grow is still half faded. */
	seen: Keyframe;
	/** Its words, to tell a count that changed in place ("+3" turning "+5"). */
	text: string;
	x: number;
	y: number;
};

export type MorphSnapshot = {
	pieces: Element[];
	known: Set<Element>;
	places: Map<Element, Place>;
	shown: Map<Element, boolean>;
};

function renderedParent(element: Element): Element | null {
	let parent = element.parentElement;
	while (parent && getComputedStyle(parent).display === 'contents') parent = parent.parentElement;
	return parent;
}

function lookOf(style: CSSStyleDeclaration): Look {
	return {
		fontSize: style.fontSize,
		paddingTop: style.paddingTop,
		paddingRight: style.paddingRight,
		paddingBottom: style.paddingBottom,
		paddingLeft: style.paddingLeft,
		borderTopLeftRadius: style.borderTopLeftRadius,
		borderTopRightRadius: style.borderTopRightRadius,
		borderBottomRightRadius: style.borderBottomRightRadius,
		borderBottomLeftRadius: style.borderBottomLeftRadius
	};
}

function paintOf(style: CSSStyleDeclaration): Paint {
	return {
		backgroundColor: style.backgroundColor,
		color: style.color,
		boxShadow: style.boxShadow,
		opacity: style.opacity,
		stroke: style.stroke,
		fill: style.fill,
		borders: {
			Top: {
				width: style.borderTopWidth,
				style: style.borderTopStyle,
				color: style.borderTopColor
			},
			Right: {
				width: style.borderRightWidth,
				style: style.borderRightStyle,
				color: style.borderRightColor
			},
			Bottom: {
				width: style.borderBottomWidth,
				style: style.borderBottomStyle,
				color: style.borderBottomColor
			},
			Left: {
				width: style.borderLeftWidth,
				style: style.borderLeftStyle,
				color: style.borderLeftColor
			}
		}
	};
}

function seenOf(style: CSSStyleDeclaration): Keyframe {
	return {
		opacity: style.opacity,
		scale: style.scale === 'none' ? '1' : style.scale,
		filter: style.filter === 'none' ? 'blur(0)' : style.filter
	};
}

/**
 * Each element's box without the CSS `scale` of it and of what holds it. A size read here is
 * written back as `width` or `height`: read off a button on its way back from a press, it was the
 * shrunk one, and the morph ran to the wrong width.
 */
function restingRects(elements: Element[]) {
	const scaled = new Map<Element, { scale: number; x: number; y: number } | null>();
	const scaleOf = (node: Element) => {
		let found = scaled.get(node);
		if (found === undefined) {
			// 'none' at rest.
			const scale = parseFloat(getComputedStyle(node).scale) || 1;
			found = null;
			if (scale !== 1) {
				// Scaled about its middle, which therefore stays where it is.
				const box = node.getBoundingClientRect();
				found = { scale, x: box.x + box.width / 2, y: box.y + box.height / 2 };
			}
			scaled.set(node, found);
		}
		return found;
	};
	return new Map(
		elements.map((element) => {
			let { x, y, width, height } = element.getBoundingClientRect();
			for (let node: Element | null = element; node; node = node.parentElement) {
				const by = scaleOf(node);
				if (!by) continue;
				x = by.x + (x - by.x) / by.scale;
				y = by.y + (y - by.y) / by.scale;
				width /= by.scale;
				height /= by.scale;
			}
			return [element, new DOMRect(x, y, width, height)];
		})
	);
}

/** Where an element stands in its nearest rendered ancestor, so a parent's move is not doubled. */
function offset(element: Element, parentBox: Element | null, rects?: Map<Element, DOMRect>) {
	const own = rects?.get(element) ?? element.getBoundingClientRect();
	if (!parentBox) return { x: own.x, y: own.y };
	const box = rects?.get(parentBox) ?? parentBox.getBoundingClientRect();
	return { x: own.x - box.x, y: own.y - box.y };
}

/** Whether a piece draws a box of its own: a fill, a border or a shadow, whose size shows. */
function boxed(piece: Element, style = getComputedStyle(piece)) {
	const paints = (look: CSSStyleDeclaration) =>
		look.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
		look.backgroundImage !== 'none' ||
		look.boxShadow !== 'none';
	// An avatar draws its edge on `::after` and its rounded shape by clipping its fill: neither
	// shows on the element itself, yet both snap to the new size unless it eases too.
	const edged = ['::before', '::after'].some((pseudo) => {
		const look = getComputedStyle(piece, pseudo);
		return look.content !== 'none' && look.display !== 'none' && paints(look);
	});
	const clips = style.overflow !== 'visible' && parseFloat(style.borderTopLeftRadius) > 0;
	return (
		paints(style) ||
		edged ||
		clips ||
		parseFloat(style.borderTopWidth) +
			parseFloat(style.borderRightWidth) +
			parseFloat(style.borderBottomWidth) +
			parseFloat(style.borderLeftWidth) >
			0
	);
}

/** Whether the component already owns a CSS transition for `property`. */
function hasCssTransition(style: CSSStyleDeclaration, property: string) {
	const props = style.transitionProperty.split(',').map((p) => p.trim());
	const durations = style.transitionDuration.split(',').map((d) => parseFloat(d) || 0);
	return props.some(
		(prop, index) =>
			(prop === 'all' || prop === property) && (durations[index % durations.length] ?? 0) > 0
	);
}

/** Splits a computed `box-shadow` string into its top-level comma-separated layers. */
function splitShadows(value: string): string[] {
	if (!value || value === 'none') return [];
	const layers: string[] = [];
	let depth = 0;
	let start = 0;
	for (let i = 0; i < value.length; i++) {
		const ch = value[i];
		if (ch === '(') depth++;
		else if (ch === ')') depth--;
		else if (ch === ',' && depth === 0) {
			layers.push(value.slice(start, i).trim());
			start = i + 1;
		}
	}
	const tail = value.slice(start).trim();
	if (tail) layers.push(tail);
	return layers;
}

/**
 * Replaces every color function in a computed shadow layer with transparent while keeping `inset`
 * and every length intact: fading into `none` would otherwise shrink blur and spread to zero and
 * draw a drifting edge for a few frames.
 */
function transparentLayer(layer: string): string {
	let out = '';
	let i = 0;
	while (i < layer.length) {
		const fn = layer.slice(i).match(/^[a-z-]+\(/i);
		if (fn) {
			let depth = 1;
			let j = i + fn[0].length;
			while (j < layer.length && depth > 0) {
				if (layer[j] === '(') depth++;
				else if (layer[j] === ')') depth--;
				j++;
			}
			out += 'rgba(0, 0, 0, 0)';
			i = j;
			continue;
		}
		out += layer[i++];
	}
	return out;
}

function transparentShadow(value: string): string {
	return splitShadows(value).map(transparentLayer).join(', ');
}

function shadowsCompatible(a: string, b: string): boolean {
	const la = splitShadows(a);
	const lb = splitShadows(b);
	if (la.length === 0 || la.length !== lb.length) return false;
	return la.every((layer, index) => /\binset\b/.test(layer) === /\binset\b/.test(lb[index]));
}

/**
 * Two shadow lists that interpolate cleanly without shrinking blur or snapping across mismatched
 * layer counts or `inset` flags.
 */
function shadowPair(from: string, to: string): [string, string] {
	if (from === 'none') return [transparentShadow(to), to];
	if (to === 'none') return [from, transparentShadow(from)];
	if (shadowsCompatible(from, to)) return [from, to];
	return [`${from}, ${transparentShadow(to)}`, `${transparentShadow(from)}, ${to}`];
}

/**
 * Takes what `container` holds before a state changes: every piece it shows, and every element in
 * it with its place, look and paint. Call `play` with it once the change is drawn.
 */
export function snapshot(container: HTMLElement): MorphSnapshot {
	const pieces = [...container.children];
	const all = [...container.querySelectorAll(PARTS)];
	const rects = restingRects(all);
	const styles = new Map(all.map((element) => [element, getComputedStyle(element)]));
	return {
		pieces,
		known: new Set([container, ...all]),
		shown: new Map(all.map((element) => [element, styles.get(element)!.visibility === 'visible'])),
		places: new Map(
			all.map((element) => {
				const style = styles.get(element)!;
				const rect = rects.get(element)!;
				const parentBox = renderedParent(element);
				return [
					element,
					{
						...offset(element, parentBox, rects),
						parent: element.parentElement!,
						parentBox,
						// Every node after it, not only elements: a label is a bare text node, and the
						// framework's markers right after a part go out with it.
						after: following(element),
						display: style.display,
						floats: floats(element, style),
						boxed: boxed(element, style),
						width: rect.width,
						height: rect.height,
						look: lookOf(style),
						paint: paintOf(style),
						seen: seenOf(style),
						text: element.textContent ?? ''
					}
				];
			})
		)
	};
}

/** Whether two texts read the same once their numbers are taken out: "+3" and "+5". */
function sameButNumbers(a: string, b: string) {
	const words = (text: string) => text.trim().replace(/\d+/g, '#');
	return a !== b && /\d/.test(b) && words(a) === words(b);
}

function following(element: Element) {
	const nodes: ChildNode[] = [];
	for (let node = element.nextSibling; node; node = node.nextSibling) nodes.push(node);
	return nodes;
}

/** Whether a part sits over the row instead of in it, as a spinner over the label. */
function floats(part: Element, style = getComputedStyle(part)) {
	return style.position === 'absolute' || style.position === 'fixed';
}

/** In place: a part over the row or replacing another fades in or out where it stands. */
function fade(runner: Runner, part: Element, out: boolean, startScale = 0.75) {
	// Inner SVG shapes (<circle> in Progress Circle) scale around (0,0) and clip blur at the
	// viewBox edge; opacity alone keeps them crisp.
	const frames: Record<string, string[]> =
		part instanceof SVGElement && !(part instanceof SVGSVGElement)
			? { opacity: ['0', '1'] }
			: {
					opacity: ['0', '1'],
					scale: [String(startScale), '1'],
					filter: ['blur(2px)', 'blur(0)']
				};
	if (out) for (const key in frames) frames[key].reverse();
	return runner.run(part, frames, { ...runner.timing, fill: out ? 'forwards' : 'none' });
}

/**
 * Whether a node takes room in its row: a word, or an element in the flow. A copy on its way out,
 * an element over the row and a hidden one (the form input a checkbox carries) do not.
 */
function drawn(node: ChildNode) {
	if (node.nodeType === Node.TEXT_NODE) return Boolean(node.textContent?.trim());
	if (node.nodeType !== Node.ELEMENT_NODE) return false;
	const element = node as Element;
	const style = getComputedStyle(element);
	return (
		!element.hasAttribute('data-leaving') && !floats(element, style) && style.display !== 'none'
	);
}

/** Whether nothing else is drawn beside the part in its parent. */
function alone(part: Element) {
	return ![...part.parentElement!.childNodes].some((node) => node !== part && drawn(node));
}

/** Whether any in-flow sibling stands before the part in its parent. */
function hasDrawnBefore(part: Element) {
	for (let node = part.previousSibling; node; node = node.previousSibling) {
		if (drawn(node)) return true;
	}
	return false;
}

type Flow = { gap: number; axis: 'x' | 'y' };

/** The room the parts growing and closing inside an element add to it, along each axis. */
type Carried = Map<Element, { x: number; y: number }>;

/** How far a box may stand from where its growing parts put it and still be left to them. */
const CARRIED_SLACK = 2;

/** The CSS name of a style property: `marginInlineStart` is `margin-inline-start`. */
const cssName = (key: string) => key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/**
 * Whether a margin of the part is `auto`, which the computed style gives as the room it takes.
 * Without the typed style map, an `auto` margin set to `auto` again keeps the part where it is,
 * where any other moves it; the inline style is put back as it was.
 */
function autoMargin(part: Element, side: string) {
	const name = cssName(side);
	if (typeof part.computedStyleMap === 'function') {
		return String(part.computedStyleMap().get(name)) === 'auto';
	}
	if (!(part instanceof HTMLElement)) return false;
	const inline = part.getAttribute('style');
	const at = part.getBoundingClientRect();
	part.style.setProperty(name, 'auto', 'important');
	const moved = part.getBoundingClientRect();
	if (inline === null) part.removeAttribute('style');
	else part.setAttribute('style', inline);
	return Math.abs(at.left - moved.left) < 0.5 && Math.abs(at.top - moved.top) < 0.5;
}

/**
 * The way its parent lays a part out, if in a line: a row, where it pushes its neighbours aside,
 * or a column, where it pushes what is under it down. The gap beside it goes with it.
 */
function flowOf(parent: Element): Flow | null {
	const style = getComputedStyle(parent);
	if (!style.display.includes('flex')) return null;
	return style.flexDirection.startsWith('column')
		? { gap: parseFloat(style.rowGap) || 0, axis: 'y' }
		: { gap: parseFloat(style.columnGap) || 0, axis: 'x' };
}

/**
 * A part grows out of nothing in its row, the gap beside it with it, so what is next to it is
 * pushed along by the layout, frame by frame. Moving the rest with a transform would start a
 * frame late and show it in its new place for that frame.
 */
function grow(
	runner: Runner,
	part: Element,
	size: number,
	{ gap, axis }: Flow,
	out: boolean,
	from: Keyframe = { opacity: '1', scale: '1', filter: 'blur(0)' }
) {
	// The gap is on the side where the line goes on: after a part that leads it, before any other.
	// Using `hasDrawnBefore` ignores floating siblings (like Alert's bar) that take no space.
	const first = !hasDrawnBefore(part);
	const side =
		axis === 'x'
			? first
				? 'marginInlineEnd'
				: 'marginInlineStart'
			: first
				? 'marginBottom'
				: 'marginTop';
	const extent = axis === 'x' ? 'width' : 'height';
	// The room and the part do not change together: coming in, the room opens first and the part
	// shows once there is space for it; going out, the part is gone before its room closes. Squeezed
	// while it shows, it would be clipped and slid into its neighbour, as two steppers into each other.
	const hidden = { opacity: '0', scale: '0.75', filter: 'blur(2px)' };
	// Its padding and border close with it: at a width of 0 a chip still kept them, 12px of room
	// that the row gave back in one step when the copy went.
	const style = getComputedStyle(part);
	// It arrives at the look it rests at: a part that shows only under the pointer (a row's menu
	// button) stays unseen, instead of flashing in and blinking out as the morph ends.
	const shown = { opacity: style.opacity, scale: '1', filter: 'blur(0)' };
	// An `auto` margin that pushes the part to the end of its row is left alone: it takes up the
	// room the part leaves, frame by frame, so the part grows from that end and pushes nothing,
	// even as the row's own padding eases. Written in px it grew beside its neighbour and jumped to
	// the end at the last frame. Any other margin opens to the one it has, and closes with the gap,
	// as the part takes its room with it.
	const margin = parseFloat(style.getPropertyValue(cssName(side))) || 0;
	const keepMargin = margin > 0.5 && autoMargin(part, side);
	const [start, end] = axis === 'x' ? ['Left', 'Right'] : ['Top', 'Bottom'];
	const edges = [`padding${start}`, `padding${end}`, `border${start}Width`, `border${end}Width`];
	// Narrower than its content, it would spill over its neighbours. Held in the keyframes so no
	// inline `style` attribute is mutated or left behind after the morph settles.
	const clip = { overflow: 'clip' };
	const closed = {
		...clip,
		[extent]: '0px',
		...(keepMargin ? {} : { [side]: `${-gap}px` }),
		...Object.fromEntries(edges.map((edge) => [edge, '0px']))
	};
	const open = {
		...clip,
		[extent]: `${size}px`,
		...(keepMargin ? {} : { [side]: `${margin}px` }),
		...Object.fromEntries(edges.map((edge) => [edge, style.getPropertyValue(cssName(edge))]))
	};
	const frames: Keyframe[] = out
		? [
				// From where it stood: a part caught growing in leaves from its half-faded look.
				{ offset: 0, ...open, ...from },
				{ offset: 0.35, ...clip, ...hidden },
				{ offset: 1, ...closed, ...hidden }
			]
		: [
				{ offset: 0, ...closed, ...hidden },
				{ offset: 0.35, ...clip, ...hidden },
				{ offset: 1, ...open, ...shown }
			];
	return runner.run(part, frames, { ...runner.timing, fill: out ? 'forwards' : 'none' });
}

function addAxis(map: Map<Element, Set<'x' | 'y'>>, element: Element, axis: 'x' | 'y') {
	let set = map.get(element);
	if (!set) {
		set = new Set();
		map.set(element, set);
	}
	set.add(axis);
}

/**
 * Every part of a piece eases its size, look and position from where it stood to where it stands:
 * options turning from a column into a row, a card gaining padding, or a control stepping up a
 * size. Each moves only by what it moved within its nearest rendered ancestor.
 */
function slide(
	runner: Runner,
	piece: Element,
	before: MorphSnapshot,
	afterRects: Map<Element, DOMRect>,
	afterStyles: Map<Element, CSSStyleDeclaration>,
	afterLooks: Map<Element, Look>,
	afterParentBoxes: Map<Element, Element | null>,
	grownAncestors: Map<Element, Set<'x' | 'y'>>,
	grownParents: Map<Element, Set<'x' | 'y'>>,
	carried: Carried,
	skipElements: Set<Element>
) {
	// The shapes inside an icon scale with it: they are not parts of their own.
	const parts = [piece, ...piece.querySelectorAll(`${PARTS}:not(svg *)`)].filter((element) => {
		if (skipElements.has(element)) return false;
		const place = before.places.get(element);
		const style = afterStyles.get(element);
		return (
			place &&
			style &&
			place.parent === element.parentElement &&
			place.display !== 'none' &&
			place.display !== 'contents' &&
			style.display !== 'none' &&
			style.display !== 'contents'
		);
	});

	// First the boxes that changed size (or padding / type / corner radius): they ease to the new
	// geometry. Sizes were read before any animation started, so none reads another's start.
	for (const element of parts) {
		const place = before.places.get(element)!;
		const size = afterRects.get(element)!;
		const style = afterStyles.get(element)!;
		const look = afterLooks.get(element)!;

		// A part growing or closing inside a box carries the box's size with it, frame by frame, and
		// the box is left to the layout. Only when that accounts for the whole change: a box whose
		// words changed too (a button turning "Save changes" into a tick and "Saved") stood at
		// another width than the part's room explains, and the layout took it there in one frame
		// before the part began. That box eases from where it stood, and the part plays inside it.
		const blocked = grownAncestors.get(element);
		const room = carried.get(element);
		const carriedBy = (axis: 'x' | 'y', was: number, now: number) =>
			blocked?.has(axis) === true && Math.abs(now - (room?.[axis] ?? 0) - was) < CARRIED_SLACK;
		const grewX =
			Math.abs(place.width - size.width) >= 0.5 &&
			!carriedBy('x', place.width, size.width) &&
			!hasCssTransition(style, 'width');
		const grewY =
			Math.abs(place.height - size.height) >= 0.5 &&
			!carriedBy('y', place.height, size.height) &&
			!hasCssTransition(style, 'height');
		const canBox = place.boxed || boxed(element, style) || element instanceof SVGSVGElement;

		if ((grewX || grewY) && canBox) {
			const parentFlow = element.parentElement ? flowOf(element.parentElement) : null;
			const lockFlex = (grewX && parentFlow?.axis === 'x') || (grewY && parentFlow?.axis === 'y');
			// Words that cannot wrap, wider than a box still growing, are cut at its content edge and
			// not at its border, so the box keeps its own room beside them and reads as uncovering
			// them. Only there: any other box holds things in its padding (a close button, the
			// focus ring of a field), which a cut at the content edge hid while it grew.
			const words = grewX && style.whiteSpace === 'nowrap';
			const held: Keyframe = {
				overflow: 'clip',
				...(words ? { overflowClipMargin: 'content-box' } : {}),
				...(grewX ? { minWidth: '0px' } : {}),
				...(grewY ? { minHeight: '0px' } : {}),
				...(lockFlex ? { flexGrow: '0', flexShrink: '0', flexBasis: 'auto' } : {})
			};
			const from: Keyframe = {
				...held,
				...place.look,
				...(grewX ? { width: `${place.width}px` } : {}),
				...(grewY ? { height: `${place.height}px` } : {})
			};
			const to: Keyframe = {
				...held,
				...look,
				...(grewX ? { width: `${size.width}px` } : {}),
				...(grewY ? { height: `${size.height}px` } : {})
			};
			// A rule that turns from a row into a column (the line of a stepper) would pass through
			// a thick bar if both sides eased at once: it draws back into a dot, then runs out the
			// new way.
			const thin = (width: number, height: number) => Math.min(width, height) <= 2;
			const turned =
				grewX &&
				grewY &&
				thin(place.width, place.height) &&
				thin(size.width, size.height) &&
				place.width > place.height !== size.width > size.height;
			const dot = Math.min(place.width, place.height, size.width, size.height);
			runner.run(
				element,
				turned
					? [from, { ...held, width: `${dot}px`, height: `${dot}px`, offset: 0.5 }, to]
					: [from, to]
			);
			// It is gone while it turns: on its way it would cross the words beside it.
			if (turned) runner.run(element, { opacity: [1, 0, 0, 1], offset: [0, 0.35, 0.6, 1] });
			continue;
		}

		// Even when outer dimensions did not change (a fixed-width Alert switching to `bar`, an
		// Input switching to `underline`), padding, type size or corners may still have changed.
		const lookFrom: Keyframe = {};
		const lookTo: Keyframe = {};
		let hasLookDiff = false;
		for (const key of LOOK_KEYS) {
			if (place.look[key] === look[key]) continue;
			const cssProp = key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
			if (hasCssTransition(style, cssProp)) continue;
			lookFrom[key] = place.look[key];
			lookTo[key] = look[key];
			hasLookDiff = true;
		}
		if (hasLookDiff) runner.run(element, [lookFrom, lookTo]);
	}

	// Then every part slides by what is left: measured with those boxes at their start, a part
	// their growing already carries is not moved twice.
	const offsets = new Map(
		parts.map((element) => [element, offset(element, afterParentBoxes.get(element) ?? null)])
	);
	for (const element of parts) {
		const place = before.places.get(element)!;
		const style = afterStyles.get(element)!;
		// Do not slide across a changed coordinate frame (e.g. Button's inner span switching to/from
		// `display: contents` on `link` variant), or over an element that owns its own slide.
		if (place.parentBox !== afterParentBoxes.get(element)) continue;
		if (
			hasCssTransition(style, 'translate') ||
			hasCssTransition(style, 'transform') ||
			hasCssTransition(style, 'left') ||
			hasCssTransition(style, 'top')
		) {
			continue;
		}
		const now = offsets.get(element)!;
		const parentGrown = element.parentElement ? grownParents.get(element.parentElement) : undefined;
		const dx = parentGrown?.has('x') ? 0 : place.x - now.x;
		const dy = parentGrown?.has('y') ? 0 : place.y - now.y;
		if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
		runner.run(element, { translate: [`${dx}px ${dy}px`, '0 0'] });
	}
}

/**
 * Eases visual surface changes that happen in place when switching a variant, tone or state:
 * background, shadow, ink, borders, SVG stroke/fill and opacity. Respects transitions the
 * component already defines for itself.
 */
function morphPaint(
	runner: Runner,
	before: MorphSnapshot,
	afterStyles: Map<Element, CSSStyleDeclaration>,
	afterPaints: Map<Element, Paint>,
	skipElements: Set<Element>,
	visibilityFaded: Set<Element>
) {
	for (const [element, place] of before.places) {
		if (!element.isConnected || skipElements.has(element)) continue;
		const style = afterStyles.get(element);
		const now = afterPaints.get(element);
		if (!style || !now) continue;
		if (place.display === 'none' || style.display === 'none') continue;

		const from = place.paint;
		const framesFrom: Keyframe = {};
		const framesTo: Keyframe = {};
		let dirty = false;

		if (
			from.backgroundColor !== now.backgroundColor &&
			!hasCssTransition(style, 'background-color')
		) {
			framesFrom.backgroundColor = from.backgroundColor;
			framesTo.backgroundColor = now.backgroundColor;
			dirty = true;
		}

		if (from.boxShadow !== now.boxShadow) {
			// When a CSS transition exists and the shadow lists are structurally compatible, let
			// the component own it. When one side is `none` or layer counts / `inset` flags differ,
			// crossfade with transparent copies so blur and spread never shrink to zero.
			if (
				!hasCssTransition(style, 'box-shadow') ||
				!shadowsCompatible(from.boxShadow, now.boxShadow)
			) {
				const [sFrom, sTo] = shadowPair(from.boxShadow, now.boxShadow);
				framesFrom.boxShadow = sFrom;
				framesTo.boxShadow = sTo;
				dirty = true;
			}
		}

		if (from.color !== now.color && !hasCssTransition(style, 'color')) {
			const parentPlace = element.parentElement
				? before.places.get(element.parentElement)
				: undefined;
			const parentNow = element.parentElement ? afterPaints.get(element.parentElement) : undefined;
			const inherited =
				parentPlace &&
				parentNow &&
				from.color === parentPlace.paint.color &&
				now.color === parentNow.color;
			if (!inherited) {
				framesFrom.color = from.color;
				framesTo.color = now.color;
				dirty = true;
			}
		}

		if (
			from.opacity !== now.opacity &&
			!visibilityFaded.has(element) &&
			!hasCssTransition(style, 'opacity')
		) {
			framesFrom.opacity = from.opacity;
			framesTo.opacity = now.opacity;
			dirty = true;
		}

		for (const side of SIDES) {
			const fb = from.borders[side];
			const tb = now.borders[side];
			const cssColor = `border-${side.toLowerCase()}-color`;
			if (hasCssTransition(style, 'border-color') || hasCssTransition(style, cssColor)) continue;
			const had = parseFloat(fb.width) > 0 && fb.style !== 'none';
			const has = parseFloat(tb.width) > 0 && tb.style !== 'none';
			const colorProp = `border${side}Color`;
			const styleProp = `border${side}Style`;
			const widthProp = `border${side}Width`;
			if (!had && has && tb.color !== 'rgba(0, 0, 0, 0)') {
				framesFrom[colorProp] = 'rgba(0, 0, 0, 0)';
				framesTo[colorProp] = tb.color;
				dirty = true;
			} else if (had && !has && fb.color !== 'rgba(0, 0, 0, 0)') {
				framesFrom[styleProp] = fb.style;
				framesTo[styleProp] = fb.style;
				framesFrom[widthProp] = fb.width;
				framesTo[widthProp] = fb.width;
				framesFrom[colorProp] = fb.color;
				framesTo[colorProp] = 'rgba(0, 0, 0, 0)';
				dirty = true;
			} else if (had && has && fb.color !== tb.color) {
				framesFrom[colorProp] = fb.color;
				framesTo[colorProp] = tb.color;
				dirty = true;
			}
		}

		// SVG shapes that paint an explicit stroke or fill independent of `currentColor`
		// (like Progress Circle's arc changing tone).
		if (element instanceof SVGElement && !(element instanceof SVGSVGElement)) {
			if (
				from.stroke !== now.stroke &&
				(from.stroke !== from.color || now.stroke !== now.color) &&
				!hasCssTransition(style, 'stroke')
			) {
				framesFrom.stroke = from.stroke;
				framesTo.stroke = now.stroke;
				dirty = true;
			}
			if (
				from.fill !== now.fill &&
				(from.fill !== from.color || now.fill !== now.color) &&
				!hasCssTransition(style, 'fill')
			) {
				framesFrom.fill = from.fill;
				framesTo.fill = now.fill;
				dirty = true;
			}
		}

		if (dirty) runner.run(element, [framesFrom, framesTo]);
	}
}

/**
 * What came in with the change (an icon, a count, a bar) grows or fades in from a light blur, and
 * what went out shrinks or fades back where it was. A piece whose size, layout or paint changed
 * (a new variant, tone, size or orientation) eases smoothly to its new state. Nothing moves with
 * reduced motion.
 */
export function play(container: HTMLElement, before: MorphSnapshot, options?: MorphOptions) {
	if (reducedMotion()) return;
	// The snapshot was taken with them in place: now the new layout is read without them.
	stopPlaying(container);
	const runner = createRunner(container, options);

	const afterAll = [...container.querySelectorAll(PARTS)];
	const afterRects = restingRects(afterAll);
	const afterStyles = new Map(afterAll.map((element) => [element, getComputedStyle(element)]));
	const afterLooks = new Map(
		afterAll.map((element) => [element, lookOf(afterStyles.get(element)!)])
	);
	const afterPaints = new Map(
		afterAll.map((element) => [element, paintOf(afterStyles.get(element)!)])
	);
	const afterParentBoxes = new Map(afterAll.map((element) => [element, renderedParent(element)]));

	const wasDisplayed = (element: Element) => {
		if (element === container) return true;
		const place = before.places.get(element);
		return place !== undefined && place.display !== 'none';
	};
	const isDisplayed = (element: Element) => {
		if (element === container) return true;
		const style = afterStyles.get(element);
		return style !== undefined && style.display !== 'none';
	};

	// Outermost elements that entered (new in DOM, or revealed from `display: none`).
	const entering = afterAll.filter((element) => {
		const parent = element.parentElement;
		if (!parent || !before.known.has(parent) || !wasDisplayed(parent)) return false;
		const style = afterStyles.get(element)!;
		if (style.display === 'none') return false;
		if (!before.known.has(element)) return true;
		// Revealed from `display: none`: skip panels that own their own reveal transition.
		const place = before.places.get(element);
		return (
			place !== undefined &&
			place.display === 'none' &&
			!hasCssTransition(style, 'height') &&
			!hasCssTransition(style, 'opacity')
		);
	});

	// Outermost elements that left (removed from DOM, or hidden via `display: none`).
	type Leaving = { element: Element; place: Place; hidden: boolean };
	const leaving: Leaving[] = [];
	for (const [element, place] of before.places) {
		if (place.display === 'none') continue;
		if (!place.parent.isConnected || !before.known.has(place.parent)) continue;
		if (!isDisplayed(place.parent)) continue;
		if (!element.isConnected) {
			leaving.push({ element, place, hidden: false });
		} else {
			const style = afterStyles.get(element);
			if (
				style &&
				style.display === 'none' &&
				!hasCssTransition(style, 'height') &&
				!hasCssTransition(style, 'opacity')
			) {
				leaving.push({ element, place, hidden: true });
			}
		}
	}

	const leavingByParent = new Map<Element, Leaving[]>();
	for (const item of leaving) {
		const list = leavingByParent.get(item.place.parent) ?? [];
		list.push(item);
		leavingByParent.set(item.place.parent, list);
	}
	const enteringByParent = new Map<Element, Element[]>();
	for (const element of entering) {
		const parent = element.parentElement!;
		const list = enteringByParent.get(parent) ?? [];
		list.push(element);
		enteringByParent.set(parent, list);
	}

	// A count that changed in place, as Overflow Row's "+3" turning "+5": the same element with
	// a new number. Its box eases to the new width while the parts beside it come and go.
	for (const [element, place] of before.places) {
		if (!element.isConnected || element.parentElement !== place.parent) continue;
		if (element.childElementCount > 0) continue;
		if (!sameButNumbers(place.text, element.textContent ?? '')) continue;
		const size = afterRects.get(element)!;
		if (Math.abs(place.width - size.width) < 0.5) continue;
		runner.run(element, {
			width: [`${place.width}px`, `${size.width}px`],
			minWidth: ['0px', '0px'],
			flexShrink: ['0', '0'],
			overflow: ['clip', 'clip']
		});
	}

	const pieceOf = (element: Element) =>
		before.pieces.find((piece) => piece === element || piece.contains(element));

	const grownAncestors = new Map<Element, Set<'x' | 'y'>>();
	const grownParents = new Map<Element, Set<'x' | 'y'>>();
	const carried: Carried = new Map();
	const skipElements = new Set<Element>();

	// `room` is what the part adds to its line as it plays: its size and the gap beside it, less
	// than nothing for a part on its way out.
	const markGrown = (parent: Element, axis: 'x' | 'y', room: number) => {
		addAxis(grownParents, parent, axis);
		const piece = pieceOf(parent);
		for (let node: Element | null = parent; node && node !== container; node = node.parentElement) {
			addAxis(grownAncestors, node, axis);
			const sum = carried.get(node) ?? { x: 0, y: 0 };
			sum[axis] += room;
			carried.set(node, sum);
			if (node === piece) break;
		}
	};

	const handledParents = new Set<Element>();

	// Handle in-place replacements first:
	// 1) A lone child swapped for another (Alert's tone icon, Progress Bar <-> Circle, Checkbox
	//    check <-> dash, ScrollArea content, Calendar/Table mode).
	// 2) A 1-for-1 in-flow slot swap inside a flex container (Progress Track <-> segmented steps),
	//    where growing both at once would briefly stack two copies on top of each other.
	for (const [parent, cameList] of enteringByParent) {
		const wentList = leavingByParent.get(parent);
		if (!wentList || wentList.length === 0) continue;

		const flow = flowOf(parent);
		const inFlowCame = cameList.filter((el) => !floats(el, afterStyles.get(el)!));
		const inFlowWent = wentList.filter(
			(item) => !item.place.floats && item.place.display !== 'none'
		);

		const isLoneSwap = cameList.length === 1 && alone(cameList[0]);
		const isOneForOneFlowSwap =
			flow !== null &&
			inFlowCame.length === 1 &&
			inFlowWent.length === 1 &&
			cameList.length === 1 &&
			wentList.length === 1;

		if (!isLoneSwap && !isOneForOneFlowSwap) continue;

		const incoming = cameList[0];
		skipElements.add(incoming);
		handledParents.add(parent);
		// Respect a component's own swap animation (e.g. Stepper's mark).
		if (incoming.getAnimations().length > 0) continue;
		const rect = afterRects.get(incoming)!;
		const large = Math.max(rect.width, rect.height) >= 80;
		fade(runner, incoming, false, large ? 0.96 : 0.75);
	}

	// Non-swap entering elements.
	for (const element of entering) {
		const parent = element.parentElement!;
		if (handledParents.has(parent)) continue;
		// A part alone in its parent with nothing leaving (a tick appearing inside an empty box)
		// pushes nothing: the component draws it in on its own.
		if (alone(element)) continue;
		skipElements.add(element);
		const style = afterStyles.get(element)!;
		const flow = flowOf(parent);
		if (flow === null || floats(element, style)) {
			fade(runner, element, false);
		} else {
			const rect = afterRects.get(element)!;
			const size = flow.axis === 'x' ? rect.width : rect.height;
			grow(runner, element, size, flow, false);
			markGrown(parent, flow.axis, size + flow.gap);
		}
	}

	// Non-swap leaving elements.
	for (const { element, place, hidden } of leaving) {
		if (handledParents.has(place.parent)) continue;
		if (![...place.parent.childNodes].some(drawn)) continue;
		const flow = flowOf(place.parent);
		if (flow === null) continue;
		skipElements.add(element);
		// A copy is put back in its place in the row and shrinks there, or fades if it floated.
		const ghost = element.cloneNode(true) as HTMLElement;
		ghost.setAttribute('aria-hidden', 'true');
		ghost.dataset.leaving = '';
		if (hidden) ghost.style.setProperty('display', place.display, 'important');
		const next = place.after.find((node) => node.parentNode === place.parent);
		place.parent.insertBefore(ghost, next ?? null);
		const floating = floats(ghost);
		if (!floating) {
			markGrown(
				place.parent,
				flow.axis,
				-((flow.axis === 'x' ? place.width : place.height) + flow.gap)
			);
		}
		(floating
			? fade(runner, ghost, true)
			: grow(runner, ghost, flow.axis === 'x' ? place.width : place.height, flow, true, place.seen)
		).finished.then(
			() => ghost.remove(),
			() => ghost.remove()
		);
	}

	// What only hid or showed (a label under a spinner) fades instead of blinking.
	const visibilityFaded = new Set<Element>();
	for (const [element, was] of before.shown) {
		if (!element.isConnected) continue;
		const style = afterStyles.get(element);
		if (!style) continue;
		const now = style.visibility === 'visible';
		if (now === was) continue;
		visibilityFaded.add(element);
		const look = [
			{ visibility: 'visible', opacity: 1, filter: 'blur(0)' },
			{ visibility: 'visible', opacity: 0, filter: 'blur(2px)' }
		];
		runner.run(element, now ? look.reverse() : look);
	}

	// Ease sizes, padding, type, corners and positions on every connected piece, even when the
	// piece's own outer box kept its dimensions.
	for (const piece of before.pieces) {
		if (!piece.isConnected) continue;
		slide(
			runner,
			piece,
			before,
			afterRects,
			afterStyles,
			afterLooks,
			afterParentBoxes,
			grownAncestors,
			grownParents,
			carried,
			skipElements
		);
	}

	// Ease surface paint changes (background, shadow, ink, borders, opacity, SVG stroke/fill).
	morphPaint(runner, before, afterStyles, afterPaints, skipElements, visibilityFaded);

	runner.startOnFirstFrame();
}

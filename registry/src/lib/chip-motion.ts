import { reducedMotion, springEasing, springOf, springTo } from '@registry/lib/motion';

type Place = { x: number; y: number };
type Typed = { text: string; left: number; middle: number };

/** What the parts mark: each chip, its words, and the text field after the last one. */
const CHIP = '[data-chip]';
const INPUT = '[data-chip-input]';

/**
 * The motion of the chips of a field, for the tags input and the combobox of several values. It is
 * short: chips are added one after the other, and the next one must not wait for the last.
 *
 * On the box that wraps the chips and the field: a chip is born from the text just typed, one
 * that goes leaves its place to the others, which slide, and the field grows with them. It reads
 * what the primitive does from the page, so without script the chips are simply there.
 */
export function chipMotion(content: HTMLElement) {
	const control = content.parentElement!;
	const places = new Map<HTMLElement, Place>();
	let typed: Typed | null = null;
	let height = control.offsetHeight;

	const items = () =>
		Array.from(content.querySelectorAll<HTMLElement>(`${CHIP}, ${INPUT}`)).filter(
			(node) => !node.hasAttribute('data-exiting') && node.offsetParent === content
		);
	const placeOf = (node: HTMLElement) => ({ x: node.offsetLeft, y: node.offsetTop });
	const record = () => {
		places.clear();
		for (const node of items()) places.set(node, placeOf(node));
	};

	// Where the text stood before it became a chip. Read on the way down to the field, ahead of
	// the primitive's own handlers, which empty it.
	const remember = () => {
		const input = content.querySelector<HTMLInputElement>(INPUT);
		const text = input?.value.replace(/[,;]\s*$/, '').trim();
		if (!input || !text) return;
		typed = {
			text: text.toLowerCase(),
			left: input.offsetLeft + parseFloat(getComputedStyle(input).paddingInlineStart),
			middle: input.offsetTop + input.offsetHeight / 2
		};
	};

	// The two axes run apart, each on its own property (a spring writes its end as it starts, so
	// two of them cannot share one), and a second change takes each over with its speed.
	function slide(node: HTMLElement, dx: number, dy: number) {
		for (const [id, delta] of [
			['x', dx],
			['y', dy]
		] as const) {
			const flight = springOf(node, id)?.read();
			if (!delta && !flight) continue;
			springTo(node, {
				id,
				spring: 'quick',
				from: delta + (flight?.value ?? 0),
				velocity: flight?.velocity ?? 0,
				to: 0,
				style: (value): Record<string, string> =>
					id === 'x'
						? { translate: value ? `${value}px 0` : 'none' }
						: { transform: value ? `translateY(${value}px)` : 'none' }
			});
		}
	}

	function born(chip: HTMLElement, order: number) {
		const label = chip.querySelector<HTMLElement>('[data-chip-text]');
		if (reducedMotion()) {
			chip.animate({ opacity: [0, 1] }, { duration: 150, easing: 'ease-out' });
			return;
		}
		const from = typed;
		if (from && label && label.textContent?.trim().toLowerCase().endsWith(from.text)) {
			typed = null;
			const dx = from.left - (chip.offsetLeft + label.offsetLeft);
			const dy = from.middle - (chip.offsetTop + chip.offsetHeight / 2);
			// With no room left it lands on the next line: the words would fly over the other chips.
			if (Math.abs(dy) > chip.offsetHeight / 2) return appear(chip);
			// The words stay whole and go from where they were typed to their place in the chip.
			slide(chip, dx, dy);
			inflate(chip);
			const remove = chip.querySelector('button');
			if (remove) appear(remove);
			return;
		}
		// Pasted or set from outside: it pops where it lands, one after the other.
		appear(chip, Math.min(order, 6) * 15);
	}

	// How the kit's small parts come in: they grow with a hair of bounce, out of a soft blur.
	function appear(node: HTMLElement, delay = 0) {
		node.animate({ scale: [0.5, 1] }, { ...springEasing('throw'), delay, fill: 'backwards' });
		node.animate(
			{ opacity: [0, 1], filter: ['blur(2px)', 'blur(0)'] },
			{ duration: 150, easing: 'ease-out', delay, fill: 'backwards' }
		);
	}

	// The pill comes up behind the words, which do not scale with it: for the time of the spring
	// its fill and edge are on a layer of their own.
	function inflate(chip: HTMLElement) {
		const style = getComputedStyle(chip);
		const layer = document.createElement('span');
		layer.setAttribute('aria-hidden', 'true');
		Object.assign(layer.style, {
			position: 'absolute',
			inset: '0',
			zIndex: '-1',
			pointerEvents: 'none',
			borderRadius: style.borderRadius,
			backgroundColor: style.backgroundColor,
			boxShadow: style.boxShadow
		});
		layer.style.setProperty('corner-shape', style.getPropertyValue('corner-shape'));
		const timing = springEasing('throw');
		const bare = chip.animate(
			{
				isolation: ['isolate', 'isolate'],
				backgroundColor: ['transparent', 'transparent'],
				boxShadow: ['none', 'none']
			},
			{ duration: timing.duration }
		);
		chip.append(layer);
		layer.animate({ scale: [0.7, 1] }, timing);
		layer.animate({ opacity: [0, 1] }, { duration: 100, easing: 'ease-out' });
		const done = () => {
			bare.cancel();
			layer.remove();
		};
		bare.finished.then(done, done);
		// Taken by a key or let go before it is done: the chip shows its own looks.
		const state = new MutationObserver(() => {
			state.disconnect();
			done();
		});
		state.observe(chip, { attributes: true, attributeFilter: ['data-focused', 'data-exiting'] });
	}

	// The box follows its lines with a spring instead of jumping a row.
	function grow() {
		const flight = springOf(control, 'height')?.stop();
		control.style.height = '';
		const next = control.offsetHeight;
		const from = flight?.value ?? height;
		height = next;
		if (reducedMotion() || Math.abs(from - next) < 0.5) {
			control.style.overflow = '';
			return;
		}
		control.style.overflow = 'clip';
		const run = springTo(control, {
			id: 'height',
			spring: 'quick',
			from,
			to: next,
			velocity: flight?.velocity ?? 0,
			style: (value) => ({ height: `${value}px` })
		});
		run.finished.then(() => {
			if (springOf(control, 'height')) return;
			control.style.height = '';
			control.style.overflow = '';
		});
	}

	// A part that drops its chip at once, with no exit of its own: a picture of it fades there.
	function fade(chip: HTMLElement, place: Place) {
		if (reducedMotion()) return;
		const ghost = chip.cloneNode(true) as HTMLElement;
		for (const name of ['id', 'role', 'data-chip']) ghost.removeAttribute(name);
		ghost.setAttribute('aria-hidden', 'true');
		ghost.inert = true;
		Object.assign(ghost.style, {
			position: 'absolute',
			left: `${place.x}px`,
			top: `${place.y}px`,
			pointerEvents: 'none'
		});
		content.append(ghost);
		ghost
			.animate(
				{ scale: [1, 0.5], opacity: [1, 0], filter: ['blur(0)', 'blur(2px)'] },
				{ duration: 120, easing: 'ease-out' }
			)
			.finished.finally(() => ghost.remove());
	}

	function changed(records: MutationRecord[]) {
		// What leaves steps out of the lines where it stands, and fades there.
		for (const { type, target, removedNodes } of records) {
			for (const node of removedNodes) {
				if (!(node instanceof HTMLElement) || !node.matches(CHIP) || node.isConnected) continue;
				const place = places.get(node);
				if (place && !node.hasAttribute('data-exiting')) fade(node, place);
			}
			if (type !== 'attributes' || !(target instanceof HTMLElement)) continue;
			const place = places.get(target);
			if (!target.hasAttribute('data-exiting') || !place) continue;
			const { offsetWidth } = target;
			Object.assign(target.style, {
				position: 'absolute',
				left: `${place.x}px`,
				top: `${place.y}px`,
				width: `${offsetWidth}px`
			});
		}
		let order = 0;
		for (const node of items()) {
			const before = places.get(node);
			const now = placeOf(node);
			// The field only slides along its own line, and empty: typed text never flies over chips.
			if (node instanceof HTMLInputElement && before && (before.y !== now.y || node.value)) {
				springOf(node, 'x')?.stop();
				springOf(node, 'y')?.stop();
				node.style.translate = '';
				node.style.transform = '';
			} else if (before) slide(node, before.x - now.x, before.y - now.y);
			else if (node.matches(CHIP)) born(node, order++);
		}
		record();
		grow();
	}

	const chips = new MutationObserver(changed);
	chips.observe(content, {
		subtree: true,
		childList: true,
		characterData: true,
		attributes: true,
		attributeFilter: ['data-exiting', 'data-editing']
	});
	// A new width of the page moves the chips with it: only take note.
	const size = new ResizeObserver(() => {
		if (springOf(control, 'height')) return;
		record();
		height = control.offsetHeight;
	});
	size.observe(content);
	for (const type of ['keydown', 'input', 'focusout'] as const)
		content.addEventListener(type, remember, true);
	// The text itself can push the field to a line of its own.
	const typing = () => changed([]);
	content.addEventListener('input', typing);
	record();

	return () => {
		content.removeEventListener('input', typing);
		chips.disconnect();
		size.disconnect();
		for (const type of ['keydown', 'input', 'focusout'] as const)
			content.removeEventListener(type, remember, true);
	};
}

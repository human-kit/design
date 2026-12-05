/**
 * A mark that slides to the item that is current instead of blinking out of one and into the
 * next, as the IVF tracker's sidebar does. It measures the item against the container it sits in
 * and follows it when the container changes height (a group folding). Until it has measured, the
 * item draws itself, so the server's paint already shows where you are.
 */
export class Indicator {
	box = $state<{ top: number; left: number; width: number; height: number } | null>(null);
	/** False until the first place is known: the mark appears there, it does not slide in. */
	settled = $state(false);
	/**
	 * True a frame after `settled`: the swap from the item's own fill to the mark is drawn with no
	 * transition, or the two would cross-fade and blink on hydration.
	 */
	moving = $state(false);
	/** Folded away, or cut off by a closing group: the mark fades instead of hanging there. */
	visible = $state(false);
	/** Whether the last move may slide: not when the mark comes back from hidden, it is just there. */
	glide = $state(false);

	#container: HTMLElement | null = null;
	#selector: string | (() => string);

	/** The selector may be a function, for an item picked by state rather than by an attribute. */
	constructor(selector: string | (() => string)) {
		this.#selector = selector;
	}

	measure = () => {
		const container = this.#container;
		const item = container?.querySelector<HTMLElement>(
			typeof this.#selector === 'function' ? this.#selector() : this.#selector
		);
		if (!container || !item) {
			this.visible = false;
			return;
		}
		const outer = container.getBoundingClientRect();
		const rect = item.getBoundingClientRect();
		// A group that folds fades its links out as it starts to close: the mark goes with them, not
		// once the closing panel has cut its link off.
		const panel = item.closest<HTMLElement>('[data-collapsible-panel]');
		const folding = panel !== null && !panel.hasAttribute('data-open');
		const was = this.visible;
		this.visible = rect.height > 0 && !folding;
		this.glide = was && this.visible;
		// Hidden, the item's place is meaningless (a folded group draws nothing): keep the last one.
		if (!this.visible) return;
		this.box = {
			top: rect.top - outer.top + container.scrollTop,
			left: rect.left - outer.left,
			width: rect.width,
			height: rect.height
		};
		if (!this.settled) {
			requestAnimationFrame(() => {
				this.settled = true;
				requestAnimationFrame(() => (this.moving = true));
			});
		}
	};

	/** Watches the container. Returns the cleanup for an effect. */
	attach(container: HTMLElement) {
		this.#container = container;
		this.measure();
		const resize = new ResizeObserver(this.measure);
		resize.observe(container);
		for (const child of container.querySelectorAll('[data-collapsible-panel]'))
			resize.observe(child);
		const mutation = new MutationObserver(this.measure);
		mutation.observe(container, {
			subtree: true,
			attributes: true,
			attributeFilter: ['aria-current', 'data-active', 'data-open']
		});
		return () => {
			resize.disconnect();
			mutation.disconnect();
		};
	}

	get style() {
		if (!this.box) return 'opacity: 0';
		const { top, left, width, height } = this.box;
		return `transform: translate(${left}px, ${top}px); width: ${width}px; height: ${height}px; opacity: ${this.visible && this.settled ? 1 : 0}`;
	}
}

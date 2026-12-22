import { reducedMotion, springOf, springTo, trackVelocity } from '@registry/lib/motion';

const SLOP = 8;
// Pixels a second.
const FLICK = 300;

export type PagerOptions = {
	/** The view the finger pages: its own element, never a neighbour. */
	view: () => HTMLElement | null | undefined;
	/** Draws the neighbours, if they are not there yet. */
	prepare: () => Promise<void>;
	/** Told at the release which page it heads to, before it gets there. */
	aim: (step: number) => void;
	/** Goes one page on (1) or back (-1), and resolves once it is drawn. */
	commit: (step: number) => Promise<void>;
};

// What travels in each view. The hours, the lines and the weekdays stay where they are.
const MOVING = [
	'[data-scheduler-column]',
	'[data-scheduler-column-header]',
	'[data-scheduler-all-day]',
	'[data-scheduler-all-day-row] > [data-scheduler-event]',
	'[data-scheduler-week]'
].join(',');

/**
 * Pages a view with the finger: the dates follow 1:1 with their neighbours beside them, and a
 * spring takes them on or back with the finger's speed. It can be caught at any point.
 */
export function pager(options: PagerOptions) {
	return (host: HTMLElement) => {
		let pointer: number | null = null;
		let start = { x: 0, y: 0 };
		let base = 0;
		let x = 0;
		let locked = false;
		// The page a spring in flight is heading to.
		let heading = 0;
		let turn = 0;
		const velocity = trackVelocity();

		const view = () => options.view();
		const rtl = () => (getComputedStyle(host).direction === 'rtl' ? -1 : 1);
		const axis = () =>
			view()?.querySelector<HTMLElement>('[data-scheduler-axis]')?.offsetWidth ?? 0;
		const width = () => (view()?.clientWidth ?? 0) - axis();

		// The elements that move, and how far each stands from the page in view.
		function parts() {
			const own = view();
			if (!own) return [];
			const found: { node: HTMLElement; offset: number }[] = [];
			// Under a strip of days the column's header is hidden: its circle travels instead.
			for (const node of own.querySelectorAll<HTMLElement>(MOVING)) {
				found.push({ node, offset: 0 });
			}
			const size = width() * rtl();
			for (const node of host.querySelectorAll<HTMLElement>('[data-scheduler-peek-page]')) {
				found.push({ node, offset: Number(node.dataset.schedulerPeekPage) * size });
			}
			return found;
		}

		const styleFor = (offset: number) => (value: number) => ({
			translate: value + offset ? `${value + offset}px 0` : 'none'
		});

		function draw(value: number) {
			x = value;
			for (const { node, offset } of parts()) {
				node.style.translate = styleFor(offset)(value).translate;
			}
		}

		function rest() {
			delete host.dataset.paging;
			for (const { node } of parts()) node.style.translate = '';
			x = 0;
		}

		/** Puts the neighbours level with the page in view: the same hour at the top. */
		function align() {
			const own = view();
			if (!own) return;
			const header = own.querySelector<HTMLElement>('[data-scheduler-header]')?.offsetHeight ?? 0;
			for (const node of host.querySelectorAll<HTMLElement>(
				'[data-scheduler-peek] [data-scheduler-time-grid]'
			)) {
				const other = node.querySelector<HTMLElement>('[data-scheduler-header]')?.offsetHeight ?? 0;
				node.scrollTop = own.scrollTop + other - header;
			}
			host.style.setProperty('--scheduler-peek-inset', `${axis()}px`);
		}

		async function land(step: number) {
			heading = 0;
			if (!step) return rest();
			const own = view();
			const header = () =>
				own?.querySelector<HTMLElement>('[data-scheduler-header]')?.offsetHeight ?? 0;
			const before = header();
			await options.commit(step);
			if (own) own.scrollTop += header() - before;
			rest();
		}

		// Catches a page in flight: what it was heading to becomes the page in view.
		function catchRun() {
			const moving = parts();
			if (!moving.some(({ node }) => springOf(node, 'page'))) return false;
			options.aim(0);
			turn++;
			let value = x;
			for (const { node, offset } of moving) {
				const state = springOf(node, 'page')?.stop();
				if (state && offset === 0) value = state.value;
			}
			draw(value);
			const step = heading;
			heading = 0;
			base = value;
			if (step) {
				const shift = step * width() * rtl();
				void options.commit(step).then(() => {
					base += shift;
					align();
					draw(value + shift);
				});
			}
			return true;
		}

		function settle(speed: number) {
			const side = rtl();
			const size = width();
			let step = 0;
			// A flick turns the page whatever it covered; a slow drag has to pass half way. A finger
			// that turned back gets the page it left.
			const thrown = Math.abs(speed) > FLICK;
			if (thrown ? Math.sign(speed) === Math.sign(x) : Math.abs(x) > size / 2) {
				step = -Math.sign(x) * side;
			}
			const to = -step * side * size;
			heading = step;
			options.aim(step);
			const mine = ++turn;
			const runs = parts().map(({ node, offset }) =>
				springTo(node, {
					id: 'page',
					spring: 'default',
					from: x,
					to,
					velocity: speed,
					style: styleFor(offset)
				})
			);
			x = to;
			void Promise.all(runs.map((run) => run.finished)).then(() => {
				if (mine === turn) void land(step);
			});
		}

		const dragging = () => !!host.closest('[data-scheduler-root][data-dragging]');
		// A grid with more columns than fit scrolls sideways itself.
		const scrolls = () => {
			const own = view();
			return !own || (!('paging' in host.dataset) && own.scrollWidth > own.clientWidth + 1);
		};

		function down(event: PointerEvent) {
			if (event.pointerType === 'mouse' || !event.isPrimary) return;
			if (!view()?.contains(event.target as Node)) return;
			if (scrolls()) return;
			pointer = event.pointerId;
			start = { x: event.clientX, y: event.clientY };
			base = 0;
			velocity.reset();
			void options.prepare();
			locked = catchRun();
		}

		function move(event: PointerEvent) {
			if (event.pointerId !== pointer) return;
			const dx = event.clientX - start.x;
			const dy = event.clientY - start.y;
			if (!locked) {
				if (Math.hypot(dx, dy) < SLOP) return;
				// An event picked up, or a finger that reads the hours, is not a page.
				if (dragging() || Math.abs(dx) < Math.abs(dy) * 1.2) {
					pointer = null;
					return;
				}
				if (reducedMotion()) return;
				locked = true;
				start = { x: event.clientX, y: event.clientY };
				host.dataset.paging = '';
				align();
				velocity.add(0, event.timeStamp);
				return;
			}
			const value = base + event.clientX - start.x;
			velocity.add(value, event.timeStamp);
			const size = width();
			draw(Math.max(-size, Math.min(size, value)));
		}

		function up(event: PointerEvent) {
			if (event.pointerId !== pointer) return;
			pointer = null;
			if (locked) return settle(event.type === 'pointercancel' ? 0 : velocity.get(event.timeStamp));
			const dx = event.clientX - start.x;
			// With reduced motion nothing follows the finger: a clear swipe turns the page.
			if (reducedMotion() && Math.abs(dx) > width() / 4 && !dragging()) {
				void options.commit(-Math.sign(dx) * rtl());
			}
		}

		// A flick left to the browser starts a fling, and the next tap only stops it: the finger
		// that pages keeps its moves.
		const touchMove = (event: TouchEvent) => {
			if (locked && pointer !== null && event.cancelable) event.preventDefault();
		};

		const owner = host.ownerDocument.defaultView!;
		host.addEventListener('touchmove', touchMove, { passive: false });
		host.addEventListener('pointerdown', down);
		owner.addEventListener('pointermove', move);
		owner.addEventListener('pointerup', up);
		owner.addEventListener('pointercancel', up);
		return () => {
			host.removeEventListener('touchmove', touchMove);
			host.removeEventListener('pointerdown', down);
			owner.removeEventListener('pointermove', move);
			owner.removeEventListener('pointerup', up);
			owner.removeEventListener('pointercancel', up);
		};
	};
}

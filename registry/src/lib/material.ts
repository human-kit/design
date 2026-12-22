import { springOf, springTo } from '@registry/lib/motion';

/**
 * The surface of what floats over the page: solid, and frosted glass where the theme's glass flag
 * is on (`data-material="glass"`). One source for the menus, the navigation menu, the preview
 * card and the floating bars.
 */
export const material = 'bg-overlay glass';

/**
 * A panel grows out of what opened it (`--transform-origin`, from the positioning) on the snappy
 * spring and goes back quicker. Its surface is there almost at once, so the words of the page
 * under it never mix with its own. Transitions and not keyframes: opened again half way out, it
 * turns back from where it is. `scale` and not `transform`, and never `left` or `top`, which the
 * positioning writes. Reduced motion keeps the fade.
 */
export const grow = [
	'origin-(--transform-origin) transition-[opacity,scale]',
	'[transition-duration:60ms,var(--duration-spring-snappy)] [transition-timing-function:ease-out,var(--ease-spring-snappy)]',
	'starting:scale-[0.86] starting:opacity-0',
	'data-exiting:scale-[0.94] data-exiting:opacity-0',
	'data-exiting:[transition-duration:120ms] data-exiting:[transition-timing-function:ease-out]',
	'motion-reduce:scale-100!'
].join(' ');

/** What a panel holds shows once its surface is there. Animations: the rows keep their own
 * transitions. */
export const rise = [
	'*:animate-in *:fade-in-0 *:fill-mode-backwards',
	'*:[animation-delay:50ms] *:animation-duration-[140ms] motion-reduce:*:animate-none'
].join(' ');

const SIDES = ['left', 'top', 'width', 'height'] as const;
type Box = Partial<Record<(typeof SIDES)[number], number>>;

/**
 * A floating panel whose place and size something else writes as inline styles travels to each
 * new one on the spring, from where it is and with the speed it has, so a change of mind turns it
 * half way. The first place is drawn, not travelled to, and so is any while `when` is false, as
 * a panel following the page's scroll.
 */
export function springBox(when: () => boolean = () => true) {
	return (node: HTMLElement) => {
		let last: Box | null = null;
		const read = () => {
			if (node.style.display === 'none' || !node.style.left) return null;
			const box: Box = {};
			for (const side of SIDES) {
				const value = parseFloat(node.style.getPropertyValue(side));
				if (!Number.isNaN(value)) box[side] = value;
			}
			return box;
		};
		const follow = () => {
			const next = read();
			const before = last;
			last = next;
			if (!next || !before || !when()) return;
			for (const side of SIDES) {
				const to = next[side];
				const from = before[side];
				if (to === undefined || from === undefined || to === from) continue;
				springTo(node, {
					id: side,
					from: springOf(node, side)?.read().value ?? from,
					to,
					style: (value) => ({ [side]: `${value}px` }),
					spring: 'snappy'
				});
			}
			// The springs wrote the same values back: nothing more to follow.
			observer.takeRecords();
		};
		const observer = new MutationObserver(follow);
		observer.observe(node, { attributes: true, attributeFilter: ['style'] });
		last = read();
		return () => observer.disconnect();
	};
}

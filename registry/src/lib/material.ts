import { springOf, springTo } from '@registry/lib/motion';

/**
 * What floats over the page: a translucent surface that lets the page show through, blurred, and
 * the way such a panel arrives. Shared by the menus, the navigation menu, the preview card and the
 * toolbar, so they read as one material. Written out whole: Tailwind reads it from the source.
 */
export const material = [
	'bg-overlay/80 backdrop-blur-2xl backdrop-saturate-180',
	'[@media(prefers-reduced-transparency:reduce)]:bg-overlay [@media(prefers-reduced-transparency:reduce)]:backdrop-blur-none'
].join(' ');

/**
 * A panel grows out of what opened it (`--transform-origin`, from the positioning), sharpening as
 * it comes, on the snappy spring, and goes back quicker. Transitions and not keyframes: opened
 * again half way out, it turns back from where it is. `scale` and not `transform`, and never
 * `left` or `top`, which the positioning writes. Reduced motion keeps the fade.
 */
export const grow = [
	'origin-(--transform-origin) transition-[opacity,scale,filter]',
	'[transition-duration:160ms,var(--duration-spring-snappy),160ms] [transition-timing-function:ease-out,var(--ease-spring-snappy),ease-out]',
	'starting:scale-[0.86] starting:opacity-0 starting:blur-[6px]',
	'data-exiting:scale-[0.94] data-exiting:opacity-0 data-exiting:blur-[2px]',
	'data-exiting:[transition-duration:120ms] data-exiting:[transition-timing-function:ease-out]',
	'motion-reduce:scale-100! motion-reduce:blur-none!'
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

import '@registry/lib/press';
import { tv } from '@registry/lib/utils';
import { density } from '@registry/lib/density';
import { material } from '@registry/lib/material';

/** What a toast may carry besides its words: one button that acts on the message. */
export type ToastData = { action?: { label: string; onClick: () => void } };

/**
 * Toasts stack in the end corner as cards, at the bottom, or at the top on a phone (`toast-top:`,
 * in theme.css). At rest only the newest shows whole, the ones behind it peek out past it, a step
 * smaller each; under the pointer or
 * the focus the stack spreads into a column. A toast comes in from its edge of the screen and
 * leaves the way it is swiped.
 */
export const toastVariants = tv({
	slots: {
		// 16px off the corner, or off the screen's rounded edge and home bar where it has them.
		viewport: [
			'fixed end-[max(1rem,env(safe-area-inset-right))] w-90 max-w-[calc(100vw-2rem)] outline-hidden rtl:end-[max(1rem,env(safe-area-inset-left))]',
			'bottom-[max(1rem,env(safe-area-inset-bottom))]',
			// At the top, under the status bar or the island, and in sight when a phone's keyboard
			// has panned the page down.
			'toast-top:top-[calc(var(--visual-viewport-top,0px)+max(1rem,env(safe-area-inset-top)))] toast-top:bottom-auto'
		],
		// A toast floats, so it is of the panels' material: lighter than a card in dark.
		root: [
			material,
			'absolute inset-x-0 flex items-start gap-2.5 rounded-[var(--panel-radius,0.75rem)] p-3 shadow-lg outline-hidden select-none',
			'focus-visible:shadow-[var(--shadow-lg),var(--shadow-focus)]',
			// The place in the stack: behind, 10px up and 5% smaller a step, cut to the front one's
			// height, its words hidden; spread, the heights in front of it and a gap of 8px each.
			// The newest comes first in the list, so the order of painting is turned around by hand.
			'[--gap:8px] [--peek:10px] [z-index:calc(100-var(--toast-index))]',
			'not-data-front:not-data-expanded:h-(--toast-frontmost-height) not-data-front:not-data-expanded:overflow-hidden',
			// On glass a toast behind would show through the front one and be blurred twice. It is cut
			// to the strip that peeks over the one in front of it: its own height less, in its own
			// scale, the top of that one and the 10px it stands above it. Past its sides and top the
			// cut leaves room for the shadow, and the same shape open lets it move to and from it.
			'[@container_style(--glass:1)]:[clip-path:inset(-3rem)]',
			// A toast past the limit waits behind the stack unseen, spread or not, and fades in
			// when it comes forward. Its step would otherwise shrink past nothing and flip it.
			'data-limited:pointer-events-none data-limited:opacity-0',
			// The words of a toast behind go at once and come back as the stack spreads, without a
			// wait: the cards are in place within ~150ms, and a delay showed them empty meanwhile.
			'[&>*]:transition-opacity [&>*]:duration-200 [&>*]:ease-out',
			'not-data-front:not-data-expanded:[&>*]:opacity-0 not-data-front:not-data-expanded:[&>*]:duration-50 not-data-front:not-data-expanded:[&>*]:delay-0',
			// Everything moves on the spring: the toast rises 6px from 95% as it fades in and
			// leaves the same way, the stack's steps in 400ms and a height in its full 600ms. The
			// swipe moves it with the finger, and it leaves to the side it was swiped to.
			'[translate:var(--toast-swipe-movement-x)_var(--toast-swipe-movement-y)]',
			'transition-[transform,translate,scale,opacity,height,clip-path] ease-(--ease-spring) data-swiping:transition-none',
			'[transition-duration:400ms,400ms,400ms,400ms,600ms,400ms]',
			'data-entering:animate-toast-enter',
			'data-ending:opacity-0 data-ending:not-data-swipe-dismissed:scale-95',
			'data-[swipe-direction=right]:data-ending:[translate:calc(100%+2rem)_var(--toast-swipe-movement-y)]',
			'motion-reduce:transition-opacity',
			// The pointer crosses the gap between two spread toasts without leaving the stack.
			"after:absolute after:inset-x-0 after:h-(--gap) after:content-['']",
			// The stack grows away from its edge: upward from the bottom.
			'bottom-0 origin-bottom after:top-full',
			'[transform:translateY(calc(var(--toast-index)*var(--peek)*-1))_scale(max(0,calc(1-var(--toast-index)*0.05)))]',
			'data-expanded:[transform:translateY(calc((var(--toast-offset-y)+var(--toast-index)*var(--gap))*-1))]',
			'[@container_style(--glass:1)]:not-data-front:not-data-expanded:[clip-path:inset(-3rem_-3rem_calc((var(--toast-frontmost-height)*(1.05-var(--toast-index)*0.05)-var(--peek))/(1-var(--toast-index)*0.05))_-3rem)]',
			'data-ending:not-data-swipe-dismissed:[translate:0_6px]',
			// At the top, the same stack upside down.
			'toast-top:top-0 toast-top:bottom-auto toast-top:origin-top toast-top:[--toast-enter-y:-6px]',
			'toast-top:after:top-auto toast-top:after:bottom-full',
			'toast-top:[transform:translateY(calc(var(--toast-index)*var(--peek)))_scale(max(0,calc(1-var(--toast-index)*0.05)))]',
			'toast-top:data-expanded:[transform:translateY(calc(var(--toast-offset-y)+var(--toast-index)*var(--gap)))]',
			'toast-top:[@container_style(--glass:1)]:not-data-front:not-data-expanded:[clip-path:inset(calc((var(--toast-frontmost-height)*(1.05-var(--toast-index)*0.05)-var(--peek))/(1-var(--toast-index)*0.05))_-3rem_-3rem_-3rem)]',
			'toast-top:data-ending:not-data-swipe-dismissed:[translate:0_-6px]',
			'toast-top:data-[swipe-direction=top]:data-ending:[translate:var(--toast-swipe-movement-x)_calc(-100%-2rem)]'
		],
		icon: [
			'mt-[calc((var(--label-leading,1.25rem)-var(--icon-size,1rem))/2)] shrink-0',
			density.icon.default,
			density.icons.default
		],
		content: 'flex min-w-0 flex-1 flex-col gap-0.5',
		title: ['font-medium text-ink', density.text.label],
		description: ['text-ink-muted', density.text.label],
		// The primitive's action is a plain button, without the state marks the button's styles
		// follow, so its hover, press and ring are written on the pseudo-classes.
		action: [
			'mt-1.5 self-start',
			'hover:not-active:bg-control-hover hover:not-active:text-ink hover:not-active:shadow-control-hover',
			'active:bg-control-pressed active:shadow-control-pressed',
			'focus-visible:shadow-focus'
		],
		close: [
			// As tall in the row as one line of its words, whatever its size, so a toast of one line
			// has its words, its icon and this on one middle.
			'my-[calc((var(--label-leading,1.25rem)-var(--icon-size-sm,0.875rem)-10px)/2)]',
			'hit-area relative -me-0.5 grid size-[calc(var(--icon-size-sm,0.875rem)+10px)] shrink-0 cursor-pointer place-items-center rounded-[var(--control-radius,0.5rem)] corner-control text-ink-subtle outline-hidden',
			// An icon button: pressed it gives a little, as the kit's buttons do.
			'press [--press:var(--press-scale-icon)] hover:bg-hover hover:text-ink focus-visible:shadow-focus',
			density.icons.sm
		]
	}
});

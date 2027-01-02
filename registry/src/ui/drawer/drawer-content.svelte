<script lang="ts">
	import {
		drawerContentVariants,
		type DrawerSize,
		type DrawerSide
	} from './drawer-content-variants';
	import { useLabels } from '@registry/lib/labels';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import XIcon from '@lucide/svelte/icons/x';
	import { setContext, type ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { buttonVariants } from '@registry/ui/button';
	import { drawerBarKey, type DrawerBarState } from './drawer-bar-context';
	import { dropSecondTap } from './drop-second-tap';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';
	import { sheetFrame } from '@registry/lib/presentation';
	import type { Backdrop } from '@registry/lib/overlay-motion';

	type Props = ComponentProps<typeof DrawerPrimitive.Content> & {
		/** The edge it hangs on. Give the root the same `side`: the root owns the gesture. */
		side?: DrawerSide;
		size?: DrawerSize;
		/** Shows a close button in the top corner. A panel with a `Drawer.Bar` has none. */
		showCloseButton?: boolean;
		/** The accessible name of the close button. */
		closeLabel?: string;
		/**
		 * The grab bar of a sheet at the bottom. A sheet made of cards of its own, as the menu's
		 * action sheet, has none: it is dragged by its cards.
		 */
		grabBar?: boolean;
		/** No surface of its own, for content that draws its own cards, as that action sheet. */
		bare?: boolean;
		/**
		 * The shade over the page. `false` for a panel that shares the screen with what is behind
		 * it, on a root with `modal={false}` and `shouldCloseOnInteractOutside={false}`.
		 */
		curtain?: boolean;
		/** What is behind: the theme's flag (`data-backdrop`) unless said here. */
		backdrop?: Backdrop;
	};

	let {
		class: className,
		side = 'right',
		size = 'md',
		children,
		showCloseButton = true,
		closeLabel,
		grabBar = true,
		bare = false,
		curtain = true,
		backdrop,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const bar = $state<DrawerBarState>({ present: false });
	setContext(drawerBarKey, bar);

	// Mounted only while open: a sheet rides up above a phone's keyboard.
	$effect(() => trackVisualViewport());

	// What brings up a keyboard: not a checkbox, a range, a file or a read-only field.
	const FIELD = ':read-write:not([inputmode=none])';

	// The browser says the keyboard is up only once it is, and the new margin then moves a sheet in
	// one frame, out from behind it. It slides there instead. `transform` is free for it: the
	// entrance and the drag use `translate`. A keyboard covers the page, or, with
	// `resizes-content`, takes some of its height under a field. A turn of the phone changes the
	// page's width, and a window resized with no field typed in is no keyboard: the sheet is then
	// where it belongs.
	function rise(node: HTMLElement) {
		const viewport = window.visualViewport;
		if (side !== 'bottom' || !viewport) return;
		const bottom = () => node.offsetTop + node.offsetHeight;
		const page = node.ownerDocument.documentElement;
		const typing = () => !!node.ownerDocument.activeElement?.matches(FIELD);
		let last = bottom();
		let width = page.clientWidth;
		let height = page.clientHeight;
		// Typed in at the last resize: the keyboard may be on its way down, the focus gone already.
		let typed = typing();
		let frame = 0;
		const settle = () => {
			cancelAnimationFrame(frame);
			// After the variables of the new view are written and laid out, before the paint.
			frame = requestAnimationFrame(() => {
				const moved = last - bottom();
				const turned = width !== page.clientWidth;
				const keyboard = height === page.clientHeight || typed || typing();
				last = bottom();
				width = page.clientWidth;
				height = page.clientHeight;
				typed = typing();
				if (!moved || turned || !keyboard) return;
				if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
				node.animate(
					[{ transform: `translate3d(0, ${moved}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
					{ duration: 260, easing: 'cubic-bezier(0.32, 0.72, 0, 1)' }
				);
			});
		};
		// What the sheet holds may have changed its height since: read again as a field is taken.
		// Only a field: on any other focus the read would lay the sheet out in the middle of a mount.
		const note = (event: FocusEvent) => {
			if ((event.target as Element).matches(FIELD)) last = bottom();
		};
		node.addEventListener('focusin', note);
		viewport.addEventListener('resize', settle);
		return () => {
			cancelAnimationFrame(frame);
			node.removeEventListener('focusin', note);
			viewport.removeEventListener('resize', settle);
		};
	}

	// The library hides the overlay of a drawer opened over another, whose curtain is there
	// already. Over one with `curtain={false}` it is not, so this one shows.
	function shadeAlone(node: HTMLElement) {
		const drawn = [...document.querySelectorAll<HTMLElement>('[data-drawer-overlay]')].some(
			(other) => other !== node && !('exiting' in other.dataset)
		);
		node.toggleAttribute('data-alone', !drawn);
	}
</script>

<DrawerPrimitive.Portal>
	{#if curtain}
		<!-- The backdrop of everything that takes the screen. It fades with the panel, and the
		     curtain of a drawer opened over another stands down. -->
		<DrawerPrimitive.Overlay
			{@attach shadeAlone}
			data-backdrop={backdrop}
			class={cn(
				'fixed inset-0',
				sheetFrame.curtain,
				'transition-opacity duration-260 ease-(--ease-out-cubic) will-change-[opacity]',
				'data-exiting:opacity-0 data-exiting:duration-180 data-starting-style:opacity-0',
				// On its way out it takes no press: a tap meant for the page is not lost in the fade. The
				// second tap of a double tap is dropped by the panel (`dropSecondTap`).
				'data-exiting:pointer-events-none',
				'data-alone:block! not-data-alone:data-nested:bg-transparent not-data-alone:data-nested:backdrop-filter-none! data-swiping:transition-none',
				// In step with a panel that travels the whole way, which takes longer: a sheet, and on
				// touch the side panels too.
				side === 'top' || side === 'bottom'
					? 'duration-360 data-exiting:duration-260'
					: 'touch:motion-safe:duration-360 touch:motion-safe:data-exiting:duration-260'
			)}
		/>
	{/if}
	<DrawerPrimitive.Content
		{@attach rise}
		{@attach dropSecondTap}
		data-side={side}
		class={drawerContentVariants({
			side,
			size,
			bare,
			// With no curtain of its own, the one of a drawer over it shades it already.
			class: cn(!curtain && 'after:hidden', className)
		})}
		{...restProps}
	>
		{#if side === 'bottom' && grabBar}
			<!-- The grab bar. A mouse drags the panel by it: a drag in the body selects text. -->
			<div
				aria-hidden="true"
				class="bg-track-strong relative z-20 mx-auto mt-2 h-1 w-9 shrink-0 rounded-full"
			></div>
		{/if}
		{@render children?.()}
		<!-- After the content on purpose, as the dialog's: the focus goes to the first control, and
		     a key pressed out of habit does not close the panel that just opened. -->
		{#if showCloseButton && !bar.present}
			<DrawerPrimitive.Close
				data-drawer-corner=""
				class={buttonVariants({
					variant: 'ghost',
					size: 'icon-sm',
					// In the corner as far in as a row sits in a panel, so the two corners run
					// parallel; under the grab bar on a sheet. On touch, level with the title.
					class: cn(
						'touch:end-3 absolute z-20',
						side === 'bottom'
							? 'touch:top-6 end-1.5 top-4.5'
							: 'touch:top-3 end-[var(--panel-pad,0.25rem)] top-[var(--panel-pad,0.25rem)]'
					)
				})}
			>
				<XIcon aria-hidden="true" />
				<span class="sr-only">{closeLabel ?? labels.close}</span>
			</DrawerPrimitive.Close>
		{/if}
	</DrawerPrimitive.Content>
</DrawerPrimitive.Portal>

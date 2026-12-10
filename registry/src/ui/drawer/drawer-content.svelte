<script lang="ts">
	import {
		drawerContentVariants,
		type DrawerSize,
		type DrawerSide
	} from './drawer-content-variants';
	import { useLabels } from '@registry/lib/labels';
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import XIcon from '@lucide/svelte/icons/x';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { buttonVariants } from '@registry/ui/button';

	type Props = ComponentProps<typeof DrawerPrimitive.Content> & {
		/** The edge it hangs on. Give the root the same `side`: the root owns the gesture. */
		side?: DrawerSide;
		size?: DrawerSize;
		/** Shows a close button in the top corner. */
		showCloseButton?: boolean;
		/** The accessible name of the close button. */
		closeLabel?: string;
	};

	let {
		class: className,
		side = 'right',
		size = 'md',
		children,
		showCloseButton = true,
		closeLabel,
		...restProps
	}: Props = $props();

	const labels = useLabels();
</script>

<DrawerPrimitive.Portal>
	<!-- A light curtain, lighter than a dialog's: the page stays in view beside the panel. It is
	     the shade of a shadow, so it darkens the page in the dark theme too. It fades with the
	     panel, and the curtain of a drawer opened over another stands down. -->
	<DrawerPrimitive.Overlay
		class={cn(
			'fixed inset-0 bg-(--fall) transition-opacity duration-260 ease-(--ease-out-cubic)',
			'data-exiting:opacity-0 data-exiting:duration-180 data-starting-style:opacity-0',
			'data-nested:bg-transparent data-swiping:transition-none',
			// In step with a sheet, which takes longer to travel the whole way.
			(side === 'top' || side === 'bottom') && 'duration-360 data-exiting:duration-260'
		)}
	/>
	<DrawerPrimitive.Content
		class={drawerContentVariants({ side, size, class: cn(className) })}
		{...restProps}
	>
		{#if side === 'bottom'}
			<!-- The grab bar. A mouse drags the panel by it: a drag in the body selects text. -->
			<div
				aria-hidden="true"
				class="bg-track-strong mx-auto mt-2 h-1 w-9 shrink-0 rounded-full"
			></div>
		{/if}
		{@render children?.()}
		<!-- After the content on purpose, as the dialog's: the focus goes to the first control, and
		     a key pressed out of habit does not close the panel that just opened. -->
		{#if showCloseButton}
			<DrawerPrimitive.Close
				class={buttonVariants({
					variant: 'ghost',
					size: 'icon-sm',
					class: cn('absolute right-1.5 z-10', side === 'bottom' ? 'top-4.5' : 'top-1.5')
				})}
			>
				<XIcon aria-hidden="true" />
				<span class="sr-only">{closeLabel ?? labels.close}</span>
			</DrawerPrimitive.Close>
		{/if}
	</DrawerPrimitive.Content>
</DrawerPrimitive.Portal>

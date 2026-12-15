<script lang="ts">
	import { dialogContentVariants, type DialogSize } from './dialog-content-variants';
	import { useLabels } from '@registry/lib/labels';
	import { Dialog as DialogPrimitive } from '@human-kit/ui/dialog';
	import XIcon from '@lucide/svelte/icons/x';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { buttonVariants } from '@registry/ui/button';
	import { trackVisualViewport } from '@registry/lib/visual-viewport';

	type Props = ComponentProps<typeof DialogPrimitive.Content> & {
		size?: DialogSize;
		/** Shows a close button in the top corner. */
		showCloseButton?: boolean;
		/** The accessible name of the close button. */
		closeLabel?: string;
	};

	let {
		class: className,
		size = 'sm',
		children,
		showCloseButton = true,
		closeLabel,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	// Mounted only while open: the panel fits the part a phone's keyboard leaves.
	$effect(() => trackVisualViewport());
</script>

<DialogPrimitive.Portal>
	<DialogPrimitive.Overlay
		class={cn(
			'fixed inset-0 bg-black/20 backdrop-blur-sm',
			'data-entering:animate-in data-entering:fade-in-0 data-entering:animation-duration-[100ms]',
			'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:animation-duration-[100ms]'
		)}
	/>
	<DialogPrimitive.Content
		class={dialogContentVariants({ size, class: cn(className) })}
		{...restProps}
	>
		{@render children?.()}
		<!-- After the content on purpose: the focus goes to the first control in the order of the
		     page, and a close button first would take it in every dialog. A key pressed out of
		     habit would then close the dialog that just opened. It is placed in the corner, thus
		     the order on screen does not change. -->
		{#if showCloseButton}
			<DialogPrimitive.Close
				class={buttonVariants({
					variant: 'ghost',
					size: 'icon-sm',
					// In the corner, as far in as a row sits in a panel, so its corner and the panel's
					// run parallel. On touch, level with the title.
					class:
						'touch:top-4 touch:right-3 absolute top-[var(--panel-pad,0.25rem)] right-[var(--panel-pad,0.25rem)] z-10'
				})}
			>
				<XIcon aria-hidden="true" />
				<span class="sr-only">{closeLabel ?? labels.close}</span>
			</DialogPrimitive.Close>
		{/if}
	</DialogPrimitive.Content>
</DialogPrimitive.Portal>

<script lang="ts">
	import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { underOverlay, type Under } from '@registry/lib/scroll-under';

	type Props = ComponentProps<typeof DrawerPrimitive.Body> & {
		/**
		 * The body runs under the header and the footer while it scrolls, and blurs away there. Set
		 * `false` to keep the three one after the other.
		 */
		scrollUnder?: boolean;
	};

	let { class: className, children, scrollUnder = true, ...restProps }: Props = $props();

	let under = $state<Under>();
</script>

<!-- What the panel holds. It alone scrolls, and a scroll that reaches its end stops there instead
     of moving the page behind. -->
<DrawerPrimitive.Body
	class={cn(
		'flex min-h-0 flex-1 scroll-py-3 flex-col gap-3 overflow-y-auto px-[var(--overlay-px,0.75rem)] pt-1 pb-4',
		'touch:gap-4 touch:pb-[var(--overlay-px,0.75rem)]',
		className
	)}
	data-overlay-part
	{@attach scrollUnder && underOverlay((next) => (under = next))}
	{...restProps}
>
	{@render children?.()}
</DrawerPrimitive.Body>
{#if under}<ScrollEdge.Beside {under} />{/if}

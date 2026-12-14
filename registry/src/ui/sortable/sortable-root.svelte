<script lang="ts">
	import { Sortable as SortablePrimitive } from '@human-kit/ui/sortable';
	import type {
		SortableDragEndDetails,
		SortableOverlayRenderState,
		SortableRootContext
	} from '@human-kit/ui/sortable';
	import type { ComponentProps, Snippet } from 'svelte';
	import { Portal } from '@human-kit/ui/portal';
	import { aimAtCentre, copyOf, findItem, overlayScope, slideOnDrop } from '@registry/lib/drag';
	import { cn } from '@registry/lib/utils';
	import { sortableVariants } from './sortable-variants';

	type Props = ComponentProps<typeof SortablePrimitive.Root> & {
		/**
		 * Draws the copy that follows the pointer yourself. The default is a copy of the item,
		 * raised.
		 */
		overlay?: Snippet<[SortableOverlayRenderState]>;
	};

	let {
		overlay,
		onDragEnd,
		class: className,
		element = $bindable(null),
		context = $bindable(),
		children,
		...restProps
	}: Props = $props();

	const styles = sortableVariants();

	// The page changes after this call: the places are read now, and the items slide from them.
	function handleDragEnd(details: SortableDragEndDetails) {
		slideOnDrop(element, String(details.itemId));
		onDragEnd?.(details);
	}

	const pointerDrag = $derived((context as SortableRootContext | undefined)?.isPointerDrag);

	// A drag aims with the centre of what it carries, not with the pointer: see `aimAtCentre`.
	$effect(() => aimAtCentre(element));
</script>

<!--
	The lists, and the copy under the pointer during a drag. While a pointer carries an item the
	hand closes over everything in the root, whatever it passes over.
-->
<SortablePrimitive.Root
	bind:element
	bind:context
	onDragEnd={handleDragEnd}
	class={cn(pointerDrag && '**:cursor-grabbing', className)}
	data-pointer-drag={pointerDrag || undefined}
	{...restProps}
>
	{@render children?.()}
	<!-- The copy is `position: fixed`, thus drawn under the body: an ancestor that transforms, filters
	     or contains its layout (`content-visibility`, `contain`) would place it in that ancestor's
	     box, far from the pointer. Only during a pointer drag, so it comes last in the body, above
	     a dialog that holds the root, and the server draws nothing for it. -->
	{#if pointerDrag}
		{@const scope = overlayScope(element)}
		<Portal>
			<SortablePrimitive.Overlay
				class={cn(styles.overlay(), scope.dark && 'dark')}
				data-density={scope.density}
				data-drag-overlay={element?.id}
			>
				{#snippet children(state: SortableOverlayRenderState)}
					{#if overlay}
						{@render overlay(state)}
					{:else}
						{@const key = String(state.itemId)}
						<!-- A const: the state is new each time the target changes, the key is not, thus the
						     copy is made once a drag and lifts once. -->
						<div class="contents" {@attach copyOf(findItem(element, key))}></div>
					{/if}
				{/snippet}
			</SortablePrimitive.Overlay>
		</Portal>
	{/if}
</SortablePrimitive.Root>

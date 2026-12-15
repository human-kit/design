<script lang="ts" generics="C">
	import { Kanban as KanbanPrimitive } from '@human-kit/ui/kanban';
	import type { KanbanDragEndDetails, KanbanOverlayRenderState } from '@human-kit/ui/kanban';
	import type { SortableRootContext } from '@human-kit/ui/sortable';
	import type { ComponentProps, Snippet } from 'svelte';
	import { Portal } from '@human-kit/ui/portal';
	import { aimAtCentre, copyOf, findItem, overlayScope, slideOnDrop } from '@registry/lib/drag';
	import { cn } from '@registry/lib/utils';
	import { kanbanVariants } from './kanban-variants';

	type Props = ComponentProps<typeof KanbanPrimitive.Root<C>> & {
		/**
		 * Draws the copy that follows the pointer yourself, for a card or a column. The default is a
		 * copy of what is dragged, raised.
		 */
		overlay?: Snippet<[KanbanOverlayRenderState]>;
	};

	let {
		columns = $bindable(),
		overlay,
		onDragEnd,
		class: className,
		element = $bindable(null),
		context = $bindable(),
		children,
		...restProps
	}: Props = $props();

	const styles = kanbanVariants();

	// The page changes after this call: the places are read now, and the cards or the columns
	// slide from them. Only the kind that moved: a column carries its cards with it.
	function handleDragEnd(details: KanbanDragEndDetails) {
		slideOnDrop(element, `${details.kind}:${String(details.id)}`, `${details.kind}:`);
		onDragEnd?.(details);
	}

	const pointerDrag = $derived((context as SortableRootContext | undefined)?.isPointerDrag);

	// A drag aims with the centre of what it carries, not with the pointer: see `aimAtCentre`.
	$effect(() => aimAtCentre(element));
</script>

<!--
	The board, and the copy under the pointer during a drag. While a pointer carries a card or a
	column the hand closes over everything in the root.
-->
<KanbanPrimitive.Root
	bind:columns
	bind:element
	bind:context
	onDragEnd={handleDragEnd}
	class={cn(styles.root(), pointerDrag && '**:cursor-grabbing', className)}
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
			<KanbanPrimitive.Overlay
				class={cn(styles.overlay(), scope.dark && 'dark')}
				data-density={scope.density}
				data-drag-overlay={element?.id}
			>
				{#snippet children(state: KanbanOverlayRenderState)}
					{#if overlay}
						{@render overlay(state)}
					{:else}
						{@const key = `${state.kind}:${String(state.id)}`}
						<!-- A const: the state is new each time the target changes, the key is not, thus the
						     copy is made once a drag and lifts once. -->
						<div class="contents" {@attach copyOf(findItem(element, key))}></div>
					{/if}
				{/snippet}
			</KanbanPrimitive.Overlay>
		</Portal>
	{/if}
</KanbanPrimitive.Root>

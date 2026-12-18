<script lang="ts">
	import { Kanban as KanbanPrimitive } from '@human-kit/ui/kanban';
	import type { KanbanColumnRenderState } from '@human-kit/ui/kanban';
	import { getSortableRootContext } from '@human-kit/ui/sortable';
	import Lock from '@lucide/svelte/icons/lock';
	import type { ComponentProps, Snippet } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import { kanbanVariants } from './kanban-variants';

	type Props = Omit<ComponentProps<typeof KanbanPrimitive.Column>, 'children'> & {
		/** The title in the header. The default is `label`. */
		title?: string;
		/** Controls beside the header, as a menu of the column: the header itself is its grip. */
		actions?: Snippet<[KanbanColumnRenderState]>;
		/** What the column says while it holds no card. */
		emptyText?: string;
		/** The cards. */
		children?: Snippet;
	};

	let {
		id,
		label,
		title,
		actions,
		emptyText,
		class: className,
		element = $bindable(null),
		children: cards,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const styles = kanbanVariants();

	// The tray goes a shade deeper only for a card from another column: not under its own cards
	// as they are put in order.
	const root = getSortableRootContext();
	const receiving = $derived.by(() => {
		const drag = root?.drag;
		return !!drag && drag.target?.listId === id && drag.from.listId !== id;
	});
</script>

<!--
	A column: its header, the grip that moves it with the title and the count of its cards, and the
	tray of cards under it. The count reads "2 / 3" against a limit, and turns to the warning tone
	once the column is full.
-->
<KanbanPrimitive.Column
	{id}
	{label}
	bind:element
	class={styles.column({ class: className })}
	data-drag-key="column:{String(id)}"
	data-receiving={receiving || undefined}
	{...restProps}
>
	{#snippet children(state: KanbanColumnRenderState)}
		<div class={styles.head()}>
			<KanbanPrimitive.ColumnHeader class={styles.header()}>
				{#if state.locked}<Lock class={styles.lock()} aria-hidden="true" />{/if}
				<span class={styles.title()}>{title ?? label}</span>
				<!-- The limit is a part of its own, so a limit set or lifted grows in beside the number. -->
				<span class={styles.count()}
					><span>{state.count}</span>{#if state.maxCards !== undefined}<span
							>/ {state.maxCards}</span
						>{/if}</span
				>
			</KanbanPrimitive.ColumnHeader>
			{@render actions?.(state)}
		</div>
		<KanbanPrimitive.CardList class={styles.cards()}>
			{@render cards?.()}
			<span class={styles.empty()}>{emptyText ?? labels.nothingHere}</span>
		</KanbanPrimitive.CardList>
	{/snippet}
</KanbanPrimitive.Column>

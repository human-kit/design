<script lang="ts">
	import { Sortable as SortablePrimitive } from '@human-kit/ui/sortable';
	import type { SortableMoveTargetsRenderState } from '@human-kit/ui/sortable';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import type { ComponentProps } from 'svelte';
	import * as Menu from '@registry/ui/menu';
	import { sortableVariants } from './sortable-variants';

	type Props = ComponentProps<typeof SortablePrimitive.MoveTargets> & {
		/** The class names of the button that opens the menu. */
		class?: string;
	};

	let { itemId, listPosition = 'end', class: className, children: content }: Props = $props();

	const styles = sortableVariants();
</script>

<!--
	A second way to move an item, for whoever cannot drag: a menu of the places it can go, one step
	back and forward and the two ends of its list, then each other list that takes it. A choice
	moves it as a drop does, with an announcement and the focus back on it. Give `children` to show
	the places another way, as buttons.
-->
<SortablePrimitive.MoveTargets {itemId} {listPosition}>
	{#snippet children(state: SortableMoveTargetsRenderState)}
		{#if content}
			{@render content(state)}
		{:else}
			<Menu.Root>
				<Menu.Trigger
					variant="ghost"
					size="icon-xs"
					class={styles.moveTrigger({ class: className })}
					aria-label={state.triggerLabel}
					data-sortable-move-targets=""
				>
					<Ellipsis aria-hidden="true" />
				</Menu.Trigger>
				<Menu.Content placement="bottom-end">
					{#each state.targets as target, index (target.key)}
						{#if target.kind === 'list' && state.targets[index - 1]?.kind !== 'list'}
							<Menu.Separator />
						{/if}
						<Menu.Item disabled={target.disabled} onAction={target.move}>{target.label}</Menu.Item>
					{/each}
				</Menu.Content>
			</Menu.Root>
		{/if}
	{/snippet}
</SortablePrimitive.MoveTargets>

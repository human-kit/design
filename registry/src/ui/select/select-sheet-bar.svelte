<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import * as Drawer from '@registry/ui/drawer';
	import { getSelectSheetContext, registerSheetPart } from './select-sheet-context';

	/**
	 * The drawer's bar, for the select's sheet: `start` and `end` take the actions, a
	 * `Select.SheetAction` each, and the children the title, the field's name by default.
	 */
	type Props = ComponentProps<typeof Drawer.Bar>;

	let { children, ...restProps }: Props = $props();

	const sheet = getSelectSheetContext();
	registerSheetPart('bar', bar);
</script>

<!-- Drawn by `Select.Content` above the list, in the sheet only: nothing here, nor in a popover.
     It is the drawer's own bar, so the two sheets of the kit keep one look. -->
{#snippet bar()}
	<Drawer.Bar {...restProps}>
		<Drawer.Title>
			{#if children}{@render children()}{:else}{sheet?.title}{/if}
		</Drawer.Title>
	</Drawer.Bar>
{/snippet}

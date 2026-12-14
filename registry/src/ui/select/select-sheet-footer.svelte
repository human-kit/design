<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import * as Drawer from '@registry/ui/drawer';
	import { registerSheetPart } from './select-sheet-context';

	/** The drawer's footer, under the list of the select's sheet. */
	type Props = ComponentProps<typeof Drawer.Footer>;

	let { ...restProps }: Props = $props();

	registerSheetPart('footer', footer);
</script>

<!-- Drawn by `Select.Content` below the list, in the sheet only: nothing here, nor in a popover. -->
{#snippet footer()}
	<Drawer.Footer {...restProps} />
{/snippet}

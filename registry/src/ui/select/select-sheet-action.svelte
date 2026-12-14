<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import * as Drawer from '@registry/ui/drawer';
	import { getSelectSheetContext } from './select-sheet-context';

	type Props = Omit<ComponentProps<typeof Drawer.Action>, 'close'>;

	let { tone = 'cancel', onclick, ...restProps }: Props = $props();

	const sheet = getSelectSheetContext();
</script>

<!--
	The drawer's action, for the select's sheet. Both tones close it: `confirm` keeps what was
	chosen, `cancel` puts back the value the select had when the sheet opened. In a popover it draws
	nothing.
-->
{#if sheet?.mode === 'sheet'}
	<Drawer.Action
		{tone}
		close
		onclick={(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) => {
			if (tone === 'cancel') sheet.restore();
			onclick?.(event);
		}}
		{...restProps}
	/>
{/if}

<!--
	The sheet and the dialog, fetched when a picker first takes one of them: a popover on a desktop
	never does, and does not pay for them.
-->
<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import type PickerPanel from './picker-panel.svelte';
	import { load, loaded } from './picker-panel-load.svelte';

	let props: ComponentProps<typeof PickerPanel> = $props();

	const Panel = $derived(loaded());

	void load();
</script>

{#if Panel}
	<Panel {...props} />
{/if}

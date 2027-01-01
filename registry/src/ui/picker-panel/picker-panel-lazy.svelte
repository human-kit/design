<!--
	The sheet and the dialog, fetched when a picker first takes one of them: a popover on a desktop
	never does, and does not pay for them.
-->
<script lang="ts" module>
	import type { ComponentProps } from 'svelte';
	import type Panel from './picker-panel.svelte';

	// Once fetched, a panel is drawn in the same pass that asks for it.
	let loaded = $state.raw<typeof Panel>();
	let loading: Promise<void> | undefined;

	/** Fetches them, ahead of the press that opens one. */
	export function load() {
		loading ??= import('./picker-panel.svelte').then(
			(module) => void (loaded = module.default),
			// Tried again at the next opening.
			() => void (loading = undefined)
		);
		return loading;
	}
</script>

<script lang="ts">
	let props: ComponentProps<typeof Panel> = $props();

	void load();
</script>

{#if loaded}
	{@const Loaded = loaded}
	<Loaded {...props} />
{/if}

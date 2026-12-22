<!-- A fixture for the end-to-end tests, not a page of the docs. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import Basic from '$lib/demos/menubar/basic.svelte';

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main class="flex flex-col items-start gap-4 p-8 pb-80" data-hydrated={hydrated || undefined}>
	<Basic />
</main>

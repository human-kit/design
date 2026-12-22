<!-- A fixture for the end-to-end tests, not a page of the docs. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import Basic from '$lib/demos/preview-card/basic.svelte';

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="flex w-[28rem] max-w-full flex-col gap-4 p-8 pb-60"
	data-hydrated={hydrated || undefined}
>
	<Basic />
</main>

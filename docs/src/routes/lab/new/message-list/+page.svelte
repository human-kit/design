<script lang="ts">
	import { onMount } from 'svelte';
	import Chat from '$lib/demos/message-list/basic.svelte';

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-3 p-3"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Message List</h1>
	</header>
	<p class="text-ink-muted">
		Send something. With a finger, swipe the messages left to see the times.
	</p>
	<div class="[&>div]:h-[calc(100dvh-9rem)]"><Chat /></div>
</main>

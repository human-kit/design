<script lang="ts">
	import { onMount } from 'svelte';
	import * as Link from '@registry/ui/link';

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Link</h1>
	</header>
	<p class="text-ink-muted">
		Read the <Link.Root href="#consent">consent form</Link.Root> before Thursday's visit with
		<Link.Root href="#lucia">Dr. Lucía Fernández</Link.Root>, and check the
		<Link.Root href="https://www.samer.org.ar" external>SAMeR guidance</Link.Root> on frozen transfers.
	</p>
	<p class="flex gap-4">
		<Link.Root href="/lab/new/link" current>Current page</Link.Root>
		<Link.Root href="#closed" disabled>Closed record</Link.Root>
		<Link.Root href="#help" variant="muted">Help</Link.Root>
	</p>
</main>

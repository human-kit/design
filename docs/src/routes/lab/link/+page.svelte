<!-- A fixture for the end-to-end tests, not a page of the docs: the states of a link, in the
     server's HTML and after hydration. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Link from '@registry/ui/link';

	let off = $state(false);
	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main class="text-body flex flex-col items-start gap-4 p-8" data-hydrated={hydrated || undefined}>
	<Link.Root href="/lab/link">Plain</Link.Root>
	<Link.Root href="https://example.org" external>Outside</Link.Root>
	<Link.Root href="https://example.org" external rel="me">Own rel</Link.Root>
	<Link.Root href="/lab/link" aria-current="page">By attribute</Link.Root>
	<Link.Root href="/lab/link" current="step" variant="muted">By prop</Link.Root>
	<Link.Root href="/lab/link" disabled={off}>Turns off</Link.Root>
	<button type="button" onclick={() => (off = true)}>Turn off</button>
</main>

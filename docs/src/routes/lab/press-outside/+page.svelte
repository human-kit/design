<!--
	A fixture for the end-to-end tests, not a page of the docs: a menu beside a button and a link.
	A press outside an open menu only closes it: what is under the finger must not act too.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Button from '@registry/ui/button';
	import * as Menu from '@registry/ui/menu';

	let printed = $state(0);
	let ran = $state('none');
	// The tests wait for it: a click before hydration opens nothing.
	let hydrated = $state(false);
	onMount(() => {
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-col items-start gap-4 p-4" data-hydrated={hydrated || undefined}>
	<Menu.Root>
		<Menu.Trigger>Actions</Menu.Trigger>
		<Menu.Content aria-label="Actions">
			<Menu.Item onAction={() => (ran = 'edit')}>Edit the record</Menu.Item>
			<Menu.Item onAction={() => (ran = 'archive')}>Archive</Menu.Item>
		</Menu.Content>
	</Menu.Root>

	<div class="mt-48 flex items-center gap-4">
		<Button.Root variant="outline" onclick={() => printed++}>Print the receipt</Button.Root>
		<a href="#history" class="text-primary-ink underline">See the history</a>
	</div>
	<p data-testid="state">printed {printed}, ran {ran}</p>
</main>

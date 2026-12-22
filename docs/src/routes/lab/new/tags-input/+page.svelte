<script lang="ts">
	import { onMount } from 'svelte';
	import * as TagsInput from '@registry/ui/tags-input';
	import * as Input from '@registry/ui/input';

	let topics = $state(['FIV', 'Ovodonación']);

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Tags Input</h1>
	</header>
	<Input.Root aria-label="Patient" placeholder="Patient" />
	<TagsInput.Root
		aria-label="Topics"
		placeholder="Add a topic"
		clearable
		editable
		bind:value={topics}
	/>
	<TagsInput.Root aria-label="Referrals" variant="filled" placeholder="Add a doctor" />
	<TagsInput.Root
		aria-label="Up to three"
		max={3}
		placeholder="Up to three"
		defaultValue={['Rosario']}
	/>
</main>

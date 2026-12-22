<script lang="ts">
	import { onMount } from 'svelte';
	import * as PreviewCard from '@registry/ui/preview-card';

	type Person = { name: string; role: string; next: string };
	const lucia: Person = {
		name: 'Lucía Fernández',
		role: 'Gynaecologist, Rosario',
		next: 'Next free slot on Thursday at 8:30.'
	};
	const martin: Person = {
		name: 'Martín Sosa',
		role: 'Embryologist, Córdoba',
		next: 'In the lab until 14:00.'
	};

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Preview Card</h1>
	</header>
	<p class="text-small text-ink-muted">
		Hover or focus a name. A tap follows the link, with no card.
	</p>
	<PreviewCard.Root>
		<p class="text-ink-muted">
			The transfer was done by <PreviewCard.Trigger href="#lucia" payload={lucia}
				>Lucía Fernández</PreviewCard.Trigger
			>
			and the embryo was graded by <PreviewCard.Trigger href="#martin" payload={martin}
				>Martín Sosa</PreviewCard.Trigger
			>.
		</p>
		<PreviewCard.Content>
			{#snippet children({ payload }: { payload: Person })}
				<div class="flex flex-col gap-1">
					<strong class="font-medium">{payload.name}</strong>
					<span class="text-ink-muted">{payload.role}</span>
					<span class="text-ink-muted">{payload.next}</span>
				</div>
			{/snippet}
		</PreviewCard.Content>
	</PreviewCard.Root>
</main>

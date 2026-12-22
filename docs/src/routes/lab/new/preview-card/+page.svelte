<script lang="ts">
	import { onMount } from 'svelte';
	import * as PreviewCard from '@registry/ui/preview-card';
	import * as Avatar from '@registry/ui/avatar';
	import Person, { lucia, martin, type Person as Who } from './person.svelte';

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
	// The panels are portaled to <body>: the glass flag goes on <html>.
	onMount(() => {
		document.documentElement.dataset.material = 'glass';
		return () => delete document.documentElement.dataset.material;
	});

	const julieta: Who = {
		name: 'Julieta Acosta',
		role: 'Nurse coordinator',
		place: 'Rosario',
		next: 'Fri 9:00',
		patients: 162,
		years: 6,
		rating: '5.0'
	};
</script>

<main
	data-material="glass"
	class="text-body text-ink mx-auto flex min-h-dvh w-full max-w-xl flex-col gap-6 px-4 py-4"
	data-hydrated={hydrated || undefined}
>
	<a class="text-ink-muted w-fit py-1" href="/lab/new">← All</a>
	<dl class="bg-surface grid grid-cols-3 rounded-xl py-3 text-center shadow-sm sm:my-10">
		{#each [['Cycle', '2'], ['Day', '5'], ['Embryos', '3']] as [term, value] (term)}
			<div class="flex flex-col-reverse">
				<dt class="text-small text-ink-muted">{term}</dt>
				<dd class="text-xl font-semibold tabular-nums">{value}</dd>
			</div>
		{/each}
	</dl>
	<PreviewCard.Root>
		<header class="flex flex-col gap-1">
			<p class="text-small text-ink-muted">Care notes · 18 December</p>
			<h1 class="text-2xl font-semibold tracking-tight">Camila Benítez, transfer day</h1>
		</header>
		<article class="flex flex-col gap-4 text-[1.0625rem] leading-7">
			<p>
				The transfer went well. <PreviewCard.Trigger href="#lucia" payload={lucia}
					>Lucía Fernández</PreviewCard.Trigger
				> placed a single blastocyst a little after nine, graded that morning by
				<PreviewCard.Trigger href="#martin" payload={martin}>Martín Sosa</PreviewCard.Trigger>.
			</p>
			<p class="text-ink-muted">
				Camila rested for twenty minutes and left with her partner. <PreviewCard.Trigger
					href="#julieta"
					payload={julieta}>Julieta Acosta</PreviewCard.Trigger
				> will call on Friday about the medication, and the blood test is on the 29th.
			</p>
		</article>
		<ul class="bg-surface divide-line divide-y rounded-xl shadow-sm">
			{#each [lucia, martin, julieta] as person (person.name)}
				<li class="flex items-center gap-3 px-3 py-2.5">
					<Avatar.Root name={person.name} decorative />
					<span class="min-w-0 flex-1 truncate">{person.name}</span>
					<span class="text-small text-ink-muted tabular-nums">{person.next}</span>
				</li>
			{/each}
		</ul>
		<PreviewCard.Content>
			{#snippet children({ payload }: { payload: Who })}
				<Person person={payload} />
			{/snippet}
		</PreviewCard.Content>
	</PreviewCard.Root>
</main>

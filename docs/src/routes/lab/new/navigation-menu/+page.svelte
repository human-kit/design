<script lang="ts">
	import { onMount } from 'svelte';
	import * as Button from '@registry/ui/button';
	import Nav from '$lib/demos/navigation-menu/basic.svelte';
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Sparkle from '@lucide/svelte/icons/flower-2';

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
	// The panels are portaled to <body>: the glass flag goes on <html>.
	onMount(() => {
		document.documentElement.dataset.material = 'glass';
		return () => delete document.documentElement.dataset.material;
	});

	const slots = [
		['Lucía Fernández', 'First visit', 'Thu 8:30'],
		['Martín Sosa', 'Egg freezing', 'Thu 11:15'],
		['Julieta Acosta', 'FIV follow-up', 'Fri 9:00']
	];
</script>

<main
	data-material="glass"
	class="text-body text-ink mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-8 px-3 py-3 sm:px-6"
	data-hydrated={hydrated || undefined}
>
	<header class="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
		<a class="flex items-center gap-2 py-1 font-semibold" href="/lab/new">
			<span class="bg-ink text-surface grid size-7 place-items-center rounded-lg">
				<Sparkle class="size-4" aria-hidden="true" />
			</span>
			Aurora
		</a>
		<Nav />
	</header>

	<section class="flex flex-col gap-3 pt-6 sm:pt-16">
		<p class="text-small text-ink-muted">Fertility clinic in Rosario</p>
		<h1 class="max-w-lg text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
			Time is yours to choose.
		</h1>
		<p class="text-ink-muted max-w-md">
			A first visit, the laboratory and every follow-up in one place, with the same team from start
			to finish.
		</p>
		<div class="flex gap-2 pt-2">
			<Button.Root size="lg">Book a visit<ArrowRight /></Button.Root>
			<Button.Root size="lg" variant="filled">See fees</Button.Root>
		</div>
	</section>

	<section class="flex flex-col gap-2">
		<h2 class="font-semibold">Next free slots</h2>
		<ul class="bg-surface divide-line divide-y rounded-xl shadow-sm">
			{#each slots as [name, kind, when] (name)}
				<li class="flex items-center justify-between gap-3 px-3 py-2.5">
					<span class="min-w-0">
						<span class="block truncate">{name}</span>
						<span class="text-small text-ink-muted block">{kind}</span>
					</span>
					<span class="text-ink-muted tabular-nums">{when}</span>
				</li>
			{/each}
		</ul>
	</section>
</main>

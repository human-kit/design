<script lang="ts">
	import { onMount } from 'svelte';
	import * as Meter from '@registry/ui/meter';
	import * as Input from '@registry/ui/input';

	let password = $state('rosario-23');
	const score = $derived(
		[
			password.length >= 8,
			/[a-z]/.test(password),
			/\d/.test(password),
			/[^a-z\d]/i.test(password)
		].filter(Boolean).length
	);
	const words = ['Empty', 'Weak', 'Fair', 'Good', 'Strong'];

	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main
	class="text-body text-ink mx-auto flex w-full max-w-md flex-col gap-4 p-4"
	data-hydrated={hydrated || undefined}
>
	<header class="flex items-center gap-3">
		<a class="text-ink-muted py-2 pe-2" href="/lab/new">← All</a>
		<h1 class="text-heading font-medium">Meter</h1>
	</header>
	<Meter.Root label="Lab storage, Rosario" value={62} low={60} high={85} optimum={20} />
	<div
		class="bg-surface grid grid-cols-2 items-center gap-4 rounded-xl p-4 shadow-sm sm:grid-cols-4"
	>
		<Meter.Circle aria-label="Incubator 1" value={18} low={20} high={80} optimum={100} size="lg" />
		<Meter.Circle aria-label="Incubator 2" value={55} low={20} high={80} optimum={100} size="lg" />
		<Meter.Circle aria-label="Incubator 3" value={92} low={20} high={80} optimum={100} size="lg" />
		<Meter.Circle label="Beds taken" value={64} size="xl" />
	</div>
	<Input.Root bind:value={password} aria-label="Password" />
	<Meter.Root
		label="Strength"
		value={score}
		max={4}
		low={2}
		high={3}
		optimum={4}
		segments={4}
		getValueText={() => words[score]}
		showValue={false}
	/>
	<span class="text-small text-ink-muted">{words[score]}</span>
</main>

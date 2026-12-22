<!-- A fixture for the end-to-end tests, not a page of the docs: meters whose HTML and colours are
     read before and after hydration. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Meter from '@registry/ui/meter';

	let value = $state(95);
	let hydrated = $state(false);
	onMount(() => (hydrated = true));
</script>

<main class="flex w-80 flex-col gap-4 p-8" data-hydrated={hydrated || undefined}>
	<Meter.Root data-testid="plain" label="Seats taken" value={64} />
	<Meter.Root data-testid="judged" label="Documents" {value} low={70} high={90} optimum={0} />
	<Meter.Root
		data-testid="forced"
		label="Imaging"
		value={95}
		high={90}
		optimum={0}
		tone="primary"
	/>
	<Meter.Root data-testid="steps" label="Strength" value={2} max={4} segments={4} />
	<Meter.Circle data-testid="ring" label="Battery" value={15} low={20} high={80} optimum={100} />
	<button type="button" onclick={() => (value = 40)}>Free space</button>
</main>

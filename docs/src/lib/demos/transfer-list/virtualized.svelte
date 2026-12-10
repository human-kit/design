<script lang="ts">
	import { onMount } from 'svelte';
	import { densityHeight } from '@registry/lib/density';
	import * as TransferList from '@registry/ui/transfer-list';

	type Sample = { id: string; label: string };

	const kinds = ['Embryo biopsy', 'Follicular fluid', 'Semen', 'Blood', 'Endometrium'];

	// Five thousand lab samples, the same on every load.
	const samples: Sample[] = Array.from({ length: 5_000 }, (_, index) => {
		const id = `LS-${String(index + 1).padStart(5, '0')}`;
		return { id, label: `${id} · ${kinds[(index * 3) % kinds.length]}` };
	});

	let batch = $state(['LS-00004', 'LS-00009', 'LS-02500']);

	// The rows grow on a touch device: the virtualizer is told the height the page draws.
	let rowHeight = $state(24);
	onMount(() => (rowHeight = densityHeight('--row-height', 24)));
</script>

<TransferList.Root
	class="max-w-lg"
	aria-label="Samples for the PGT-A batch"
	items={samples}
	bind:value={batch}
	sourceLabel="Samples"
	targetLabel="In batch"
	virtualizer={{ rowHeight }}
/>

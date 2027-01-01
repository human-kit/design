<script lang="ts">
	import { onMount } from 'svelte';
	import { densityHeight } from '@registry/lib/density';
	import * as Autocomplete from '@registry/ui/autocomplete';

	type Embryo = { id: string; name: string };

	const grades = ['AA', 'AB', 'BA', 'BB', 'BC', 'CB'];

	// Four thousand embryos, the same on every load: cycle, day and grade come from the index.
	const embryos: Embryo[] = Array.from({ length: 4_000 }, (_, index) => {
		const cycle = String(Math.floor(index / 8) + 1).padStart(3, '0');
		const day = 5 + (index % 2);
		const grade = grades[(index * 5) % grades.length];
		const id = `E-${String(index + 1).padStart(4, '0')}`;
		return { id, name: `${id} · cycle ${cycle} · day ${day} · ${grade}` };
	});

	// The rows grow on a touch device: the virtualizer is told the height the page draws.
	let rowHeight = $state(24);
	onMount(() => (rowHeight = densityHeight('--row-height', 24)));
</script>

<!-- The root filters `items` itself; the list draws only the rows near its viewport. -->
<div class="bg-surface w-80 rounded-[var(--panel-radius,0.75rem)] shadow-sm">
	<Autocomplete.Root items={embryos}>
		<Autocomplete.Input aria-label="Search embryos" placeholder="Search embryos…" />
		<Autocomplete.List aria-label="Embryos" virtualizer={{ rowHeight }}>
			{#snippet children(embryo: Embryo)}
				<Autocomplete.Item id={embryo.id} textValue={embryo.name}>{embryo.name}</Autocomplete.Item>
			{/snippet}
			{#snippet empty()}
				<Autocomplete.Empty>No embryos match</Autocomplete.Empty>
			{/snippet}
		</Autocomplete.List>
	</Autocomplete.Root>
</div>

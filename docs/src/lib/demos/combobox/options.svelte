<script lang="ts">
	import * as Combobox from '@registry/ui/combobox';

	const slots = [
		{ id: '08:30', name: '08:30', taken: false },
		{ id: '09:00', name: '09:00', taken: true },
		{ id: '09:30', name: '09:30', taken: false },
		{ id: '10:00', name: '10:00', taken: true },
		{ id: '10:30', name: '10:30', taken: false }
	];
</script>

<Combobox.Root class="w-48" aria-label="Time" placeholder="Search a time" items={slots}>
	{#each slots as slot (slot.id)}
		<Combobox.Item id={slot.id} textValue={slot.name} disabled={slot.taken}>
			{slot.name}{#if slot.taken}
				<span class="text-ink-muted">Taken</span>{/if}
		</Combobox.Item>
	{/each}
</Combobox.Root>

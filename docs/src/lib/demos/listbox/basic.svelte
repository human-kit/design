<script lang="ts">
	import * as Listbox from '@registry/ui/listbox';

	const clinics = ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata'];
</script>

<Listbox.Root aria-label="Clinic" defaultValue={['Córdoba']} class="w-48">
	{#each clinics as clinic (clinic)}
		<Listbox.Item id={clinic}>{clinic}</Listbox.Item>
	{/each}
</Listbox.Root>

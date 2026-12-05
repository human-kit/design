<script lang="ts">
	import * as Listbox from '@registry/ui/listbox';

	const clinics = ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena'];
</script>

<Listbox.Root aria-label="Clinic" defaultValue={['Medellín']} class="w-48">
	{#each clinics as clinic (clinic)}
		<Listbox.Item id={clinic}>{clinic}</Listbox.Item>
	{/each}
</Listbox.Root>

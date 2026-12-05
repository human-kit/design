<script lang="ts">
	import * as Listbox from '@registry/ui/listbox';

	const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
</script>

<Listbox.Root
	aria-label="Clinic days"
	selectionMode="multiple"
	defaultValue={['Monday', 'Wednesday']}
	class="w-48"
>
	{#each days as day (day)}
		<Listbox.Item id={day} disabled={day === 'Friday'}>{day}</Listbox.Item>
	{/each}
</Listbox.Root>

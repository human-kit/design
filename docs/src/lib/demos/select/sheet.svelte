<script lang="ts">
	import * as Select from '@registry/ui/select';

	const provinces = [
		{ id: 'caba', label: 'Ciudad de Buenos Aires' },
		{ id: 'cordoba', label: 'Córdoba' },
		{ id: 'mendoza', label: 'Mendoza' },
		{ id: 'santa-fe', label: 'Santa Fe' }
	];
	let province = $state<string | number | null>('caba');
	let billing = $state<string | number | null>('cordoba');
</script>

<div class="flex w-full flex-col gap-4 sm:flex-row">
	<!-- On a phone the options open in a sheet from the bottom; under a mouse, in the popover. -->
	<Select.Root bind:value={province} items={provinces} class="w-full max-w-60">
		<Select.Label>Province</Select.Label>
		<Select.Trigger />
		<Select.Content>
			{#each provinces as option (option.id)}
				<Select.Item id={option.id}>{option.label}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>

	<!-- The popover on every screen. -->
	<Select.Root bind:value={billing} items={provinces} class="w-full max-w-60">
		<Select.Label>Billing province</Select.Label>
		<Select.Trigger />
		<Select.Content presentation="popover">
			{#each provinces as option (option.id)}
				<Select.Item id={option.id}>{option.label}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
</div>

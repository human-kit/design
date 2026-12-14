<script lang="ts">
	import * as Select from '@registry/ui/select';

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];
	let currency = $state<string | number | null>('ars');
</script>

<!-- On a phone the options open in a sheet from the bottom; under a mouse, in the popover. -->
<Select.Root bind:value={currency} items={currencies} class="w-full max-w-60">
	<Select.Label>Currency</Select.Label>
	<Select.Trigger />
	<Select.Content sheet="touch">
		{#each currencies as option (option.id)}
			<Select.Item id={option.id}>{option.label}</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>

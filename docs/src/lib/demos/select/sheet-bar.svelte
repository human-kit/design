<script lang="ts">
	import * as Select from '@registry/ui/select';

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];
	let currency = $state<string | number | null>('ars');
</script>

<!-- `always`, so the sheet opens under a mouse too. A choice keeps it open: Cancel puts back the
     value it opened with, Done keeps the new one. -->
<Select.Root bind:value={currency} items={currencies} closeOnSelect={false} class="w-full max-w-60">
	<Select.Label>Payment currency</Select.Label>
	<Select.Trigger />
	<Select.Content presentation="sheet">
		<Select.SheetBar>
			{#snippet start()}<Select.SheetAction>Cancel</Select.SheetAction>{/snippet}
			Currency
			{#snippet end()}<Select.SheetAction tone="confirm">Done</Select.SheetAction>{/snippet}
		</Select.SheetBar>
		{#each currencies as option (option.id)}
			<Select.Item id={option.id}>{option.label}</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>

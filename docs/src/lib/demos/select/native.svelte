<script lang="ts">
	import * as Select from '@registry/ui/select';

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];
	const clinics = [
		{ id: 'bue', label: 'Buenos Aires' },
		{ id: 'cor', label: 'Córdoba' },
		{ id: 'ros', label: 'Rosario' }
	];
	let currency = $state<string | number | null>('ars');
	let clinic = $state<string | number | null>(null);
</script>

<!-- `touch`: the phone's own picker on a phone, the kit's list under a mouse. `always`: the
     browser's own everywhere. -->
<div class="flex w-full max-w-60 flex-col gap-4">
	<Select.Root bind:value={currency} items={currencies} name="currency">
		<Select.Label>Currency</Select.Label>
		<Select.Trigger native="touch" />
		<Select.Content>
			{#each currencies as option (option.id)}
				<Select.Item id={option.id}>{option.label}</Select.Item>
			{/each}
		</Select.Content>
	</Select.Root>
	<Select.Root bind:value={clinic} items={clinics} placeholder="Choose a clinic">
		<Select.Label>Clinic</Select.Label>
		<Select.Trigger native="always" variant="filled" />
	</Select.Root>
</div>

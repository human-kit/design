<script lang="ts">
	import * as NumberField from '@registry/ui/number-field';

	const items = $state([
		{ id: 'empanadas', name: 'Empanadas de carne', price: 1800, quantity: 6 as number | null },
		{ id: 'medialunas', name: 'Medialunas de manteca', price: 950, quantity: 12 as number | null },
		{ id: 'alfajores', name: 'Alfajores de maicena', price: 1200, quantity: 4 as number | null }
	]);

	const pesos = new Intl.NumberFormat('es-AR', {
		style: 'currency',
		currency: 'ARS',
		maximumFractionDigits: 0
	});
	const total = $derived(items.reduce((sum, item) => sum + item.price * (item.quantity ?? 0), 0));
</script>

<div class="text-body grid w-80 grid-cols-[minmax(0,1fr)_7rem] items-center gap-x-3 gap-y-2">
	{#each items as item (item.id)}
		<div class="min-w-0">
			<p class="text-ink truncate">{item.name}</p>
			<p class="text-small text-ink-muted tabular-nums">{pesos.format(item.price)} each</p>
		</div>
		<NumberField.Root
			aria-label={`${item.name}, quantity`}
			layout="split"
			bind:value={item.quantity}
			min={0}
			max={48}
		/>
	{/each}
	<p class="text-ink-muted pt-1">Total</p>
	<p class="text-ink pt-1 text-end font-medium tabular-nums">{pesos.format(total)}</p>
</div>

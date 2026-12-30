<script lang="ts">
	import * as Meter from '@registry/ui/meter';
</script>

<div class="flex w-72 max-w-full flex-col gap-4">
	<Meter.Root
		label="Imaging"
		value={431}
		max={512}
		format={{ style: 'unit', unit: 'gigabyte' }}
		tone="primary"
	/>
	<Meter.Root
		label="Budget spent"
		value={1850000}
		max={2400000}
		format={{ style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }}
		tone="success"
	/>
</div>

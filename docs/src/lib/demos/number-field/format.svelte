<script lang="ts">
	import * as NumberField from '@registry/ui/number-field';

	let price = $state<number | null>(350000);
	let discount = $state<number | null>(10);
</script>

<!-- The format only draws the number: the value stays a plain 350000, and 10 for 10 %. -->
<div class="text-body grid w-72 grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-3 gap-y-3">
	<label for="number-format-price" class="text-ink-muted">Price</label>
	<NumberField.Root
		id="number-format-price"
		bind:value={price}
		min={0}
		step={1000}
		steppers={false}
		formatOptions={{ style: 'currency', currency: 'COP', maximumFractionDigits: 0 }}
	/>
	<label for="number-format-discount" class="text-ink-muted">Discount</label>
	<NumberField.Root
		id="number-format-discount"
		bind:value={discount}
		min={0}
		max={100}
		formatOptions={{ style: 'percent' }}
	/>
</div>

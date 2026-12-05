<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: fieldVariants,
			default: 'default'
		},
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{ type: 'choice', name: 'look', options: ['field', 'button'], default: 'field' },
		{ type: 'boolean', name: 'invalid', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];

	// The trigger takes the look, the root the state: each prints its own.
	const TRIGGER = ['variant', 'size', 'look'];
	const ROOT = ['invalid', 'disabled'];
</script>

<script lang="ts">
	import * as Select from '@registry/ui/select';
	import type { InputSize, InputVariant } from '@registry/ui/input';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const currencies = [
		{ id: 'cop', label: 'Colombian peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];

	let value = $state<string | number | null>('cop');

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Select from '$lib/components/ui/select';

	const currencies = [
		{ id: 'cop', label: 'Colombian peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];

	let value = $state<string | number | null>('cop');
</${'script'}>

<Select.Root bind:value items={currencies}${props(values, controls, TRIGGER)}>
	<Select.Label>Currency</Select.Label>
	<Select.Trigger${props(values, controls, ROOT)} />
	<Select.Content>
		{#each currencies as currency (currency.id)}
			<Select.Item id={currency.id}>{currency.label}</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Select.Root
			bind:value
			items={currencies}
			invalid={values.invalid as boolean}
			disabled={values.disabled as boolean}
			class="w-64"
		>
			<Select.Label>Currency</Select.Label>
			<Select.Trigger
				variant={values.variant as InputVariant}
				size={values.size as InputSize}
				look={values.look as 'field' | 'button'}
			/>
			<Select.Content>
				{#each currencies as currency (currency.id)}
					<Select.Item id={currency.id}>{currency.label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	{/snippet}
</Playground>

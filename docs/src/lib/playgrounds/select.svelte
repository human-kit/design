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
			default: 'filled'
		},
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{ type: 'choice', name: 'look', options: ['field', 'button', 'inline'], default: 'field' },
		{
			type: 'choice',
			name: 'presentation',
			options: ['auto', 'popover', 'sheet', 'dialog'],
			default: 'auto'
		},
		{ type: 'choice', name: 'native', options: ['off', 'touch', 'always'], default: 'off' },
		{ type: 'boolean', name: 'invalid', default: false, own: true },
		{ type: 'boolean', name: 'disabled', default: false }
	];

	// The root takes the state, the trigger the look and the native picker, the content the
	// presentation: each prints its own.
	const PARTS = {
		root: ['invalid', 'disabled'],
		trigger: ['variant', 'size', 'look', 'native'],
		content: ['presentation']
	};
	const others = (part: keyof typeof PARTS) =>
		controls.map((control) => control.name).filter((name) => !PARTS[part].includes(name));
	const off = (value: string | boolean) => (value === 'off' ? undefined : value);
</script>

<script lang="ts">
	import * as Select from '@registry/ui/select';
	import type { InputSize, InputVariant } from '@registry/ui/input';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];

	let value = $state<string | number | null>('ars');

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Select from '$lib/components/ui/select';

	const currencies = [
		{ id: 'ars', label: 'Argentine peso' },
		{ id: 'usd', label: 'US dollar' },
		{ id: 'eur', label: 'Euro' }
	];

	let value = $state<string | number | null>('ars');
</${'script'}>

<Select.Root bind:value items={currencies}${props(values, controls, others('root'))}>
	<Select.Label>Currency</Select.Label>
	<Select.Trigger${props(values, controls, others('trigger'))} />
	<Select.Content${props(values, controls, others('content'))}>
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
				look={values.look as 'field' | 'button' | 'inline'}
				native={off(values.native) as 'touch' | 'always' | undefined}
			/>
			<Select.Content presentation={values.presentation as 'auto' | 'popover' | 'sheet' | 'dialog'}>
				{#each currencies as currency (currency.id)}
					<Select.Item id={currency.id}>{currency.label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	{/snippet}
</Playground>

<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'variants', 'sizes'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: fieldVariants,
			default: 'filled'
		},
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{ type: 'text', name: 'placeholder', default: 'name@example.com' },
		{ type: 'boolean', name: 'invalid', default: false, own: true },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Input from '@registry/ui/input';
	import { type InputSize, type InputVariant } from '@registry/ui/input';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let email = $state('');

	function code(values: Values) {
		const placeholder = values.placeholder ? ` placeholder="${values.placeholder}"` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Input from '$lib/components/ui/input';

	let email = $state('');
</${'script'}>

<Input.Root aria-label="Email" type="email"${props(values, controls, ['placeholder'])}${placeholder} bind:value={email} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<div class="flex w-64 justify-center">
			<Input.Root
				aria-label="Email"
				type="email"
				variant={values.variant as InputVariant}
				size={values.size as InputSize}
				placeholder={values.placeholder as string}
				invalid={values.invalid as boolean}
				readonly={values.readonly as boolean}
				disabled={values.disabled as boolean}
				bind:value={email}
			/>
		</div>
	{/snippet}
</Playground>

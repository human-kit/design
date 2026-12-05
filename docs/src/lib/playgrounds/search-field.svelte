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
		{ type: 'text', name: 'placeholder', default: 'Name or ID' },
		{ type: 'boolean', name: 'invalid', default: false },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as SearchField from '@registry/ui/search-field';
	import { type SearchFieldSize, type SearchFieldVariant } from '@registry/ui/search-field';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let query = $state('');

	function code(values: Values) {
		const placeholder = values.placeholder ? ` placeholder="${values.placeholder}"` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as SearchField from '$lib/components/ui/search-field';

	let query = $state('');
</${'script'}>

<SearchField.Root aria-label="Search patients"${props(values, controls, ['placeholder'])}${placeholder} bind:value={query} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<SearchField.Root
			class="w-64"
			aria-label="Search patients"
			variant={values.variant as SearchFieldVariant}
			size={values.size as SearchFieldSize}
			placeholder={values.placeholder as string}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
			bind:value={query}
		/>
	{/snippet}
</Playground>

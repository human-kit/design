<script lang="ts" module>
	export type Specimen = {
		look: (typeof fieldVariants)[number];
		/** Holds a value; without it the placeholder shows. */
		value: boolean;
		invalid: boolean;
		disabled: boolean;
		readonly: boolean;
		/** Said in each specimen's name, so no two are named alike. */
		name: string;
	};
</script>

<script lang="ts">
	import { fieldVariants } from '@registry/lib/field-recipe';
	import type { Snippet } from 'svelte';
	import Looks from './looks.svelte';
	import State from './state.svelte';

	/** A field part in its four looks, each in every state that matters. */
	let {
		field,
		states = ['placeholder', 'value', 'focused', 'invalid', 'disabled', 'read-only'],
		min
	}: {
		field: Snippet<[Specimen]>;
		states?: ('placeholder' | 'value' | 'focused' | 'invalid' | 'disabled' | 'read-only')[];
		min?: string;
	} = $props();
</script>

<Looks looks={fieldVariants} {min}>
	{#snippet children(look)}
		{#each states as state (state)}
			<State
				label={state}
				focus={state === 'focused' ? (look === 'underline' ? 'line' : 'ring') : undefined}
			>
				{@render field({
					look,
					value: state !== 'placeholder',
					invalid: state === 'invalid',
					disabled: state === 'disabled',
					readonly: state === 'read-only',
					name: `${look}, ${state}`
				})}
			</State>
		{/each}
	{/snippet}
</Looks>

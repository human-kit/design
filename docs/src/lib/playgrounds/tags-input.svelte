<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: fieldVariants, default: 'default' },
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{ type: 'boolean', name: 'clearable', default: false },
		{ type: 'boolean', name: 'editable', default: false },
		{ type: 'boolean', name: 'invalid', default: false },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as TagsInput from '@registry/ui/tags-input';
	import { type TagsInputSize, type TagsInputVariant } from '@registry/ui/tags-input';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let topics = $state(['FIV', 'Ovodonación']);

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as TagsInput from '$lib/components/ui/tags-input';

	let topics = $state(['FIV', 'Ovodonación']);
</${'script'}>

<TagsInput.Root aria-label="Topics" placeholder="Add a topic"${props(values, controls)} bind:value={topics} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<TagsInput.Root
			class="w-72"
			aria-label="Topics"
			placeholder="Add a topic"
			variant={values.variant as TagsInputVariant}
			size={values.size as TagsInputSize}
			clearable={values.clearable as boolean}
			editable={values.editable as boolean}
			invalid={values.invalid as boolean}
			readonly={values.readonly as boolean}
			disabled={values.disabled as boolean}
			bind:value={topics}
		/>
	{/snippet}
</Playground>

<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'variants'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: fieldVariants,
			default: 'filled'
		},
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{ type: 'text', name: 'placeholder', default: 'Notes on the visit' },
		{ type: 'boolean', name: 'invalid', default: false, own: true },
		{ type: 'boolean', name: 'readonly', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Textarea from '@registry/ui/textarea';
	import { type TextareaSize, type TextareaVariant } from '@registry/ui/textarea';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	// Read-only with nothing in it would show nothing at all, so the preview has a text to keep.
	const NOTE = 'Mild pain since the transfer. Rest, and a call on Monday.';

	function code(values: Values) {
		const placeholder = values.placeholder ? ` placeholder="${values.placeholder}"` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Textarea from '$lib/components/ui/textarea';

	let notes = $state(${values.readonly ? `'${NOTE}'` : "''"});
</${'script'}>

<Textarea.Root aria-label="Notes"${props(values, controls, ['placeholder'])}${placeholder} bind:value={notes} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<div class="flex w-96 max-w-full justify-center">
			<Textarea.Root
				aria-label="Notes"
				variant={values.variant as TextareaVariant}
				size={values.size as TextareaSize}
				placeholder={values.placeholder as string}
				value={values.readonly ? NOTE : undefined}
				invalid={values.invalid as boolean}
				readonly={values.readonly as boolean}
				disabled={values.disabled as boolean}
			/>
		</div>
	{/snippet}
</Playground>

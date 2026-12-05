<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'disabled'];

	const controls: Control[] = [
		{ type: 'text', name: 'label', default: 'Supplier' },
		{ type: 'text', name: 'description', default: 'As on the invoice' },
		{
			type: 'choice',
			name: 'orientation',
			options: ['vertical', 'horizontal'],
			default: 'vertical'
		},
		// A state here: the field takes the message itself, and the panel writes one for it.
		{ type: 'boolean', name: 'error', default: false },
		{ type: 'boolean', name: 'required', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Field from '@registry/ui/field';
	import * as Input from '@registry/ui/input';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	let supplier = $state('');

	/** The message the panel's switch stands for. */
	const ERROR = 'Enter the supplier’s legal name';

	function code(values: Values) {
		// The texts are written whenever they are set: their defaults are the panel's, not the
		// component's, so `props` would leave them out. An emptied one is left out, as the preview does.
		const TEXTS = ['label', 'description'];
		const texts =
			TEXTS.filter((name) => values[name])
				.map((name) => ` ${name}="${values[name]}"`)
				.join('') + (values.error ? ` error="${ERROR}"` : '');
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Field from '$lib/components/ui/field';
	import * as Input from '$lib/components/ui/input';

	let supplier = $state('');
</${'script'}>

<Field.Root${texts}${props(values, controls, [...TEXTS, 'error'])}>
	{#snippet children(control)}
		<Input.Root {...control} placeholder="Andes Lab S.A.S." bind:value={supplier} />
	{/snippet}
</Field.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Field.Root
			class={values.orientation === 'horizontal' ? 'w-80' : 'w-64'}
			orientation={values.orientation as 'vertical' | 'horizontal'}
			label={(values.label as string) || undefined}
			description={(values.description as string) || undefined}
			error={values.error ? ERROR : undefined}
			required={values.required as boolean}
			disabled={values.disabled as boolean}
		>
			{#snippet children(control)}
				<Input.Root {...control} placeholder="Andes Lab S.A.S." bind:value={supplier} />
			{/snippet}
		</Field.Root>
	{/snippet}
</Playground>

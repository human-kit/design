<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'size', options: ['sm', 'default', 'lg'], default: 'default' },
		{ type: 'text', name: 'label', default: 'Loading history' }
	];
</script>

<script lang="ts">
	import * as Spinner from '@registry/ui/spinner';
	import { type SpinnerSize } from '@registry/ui/spinner';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	function code(values: Values) {
		// An empty label leaves the words to a screen reader, thus it is not printed.
		const label = values.label ? ` label="${values.label}"` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Spinner from '$lib/components/ui/spinner';
</${'script'}>

<Spinner.Root${props(values, controls, ['label'])}${label} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Spinner.Root size={values.size as SpinnerSize} label={(values.label as string) || undefined} />
	{/snippet}
</Playground>

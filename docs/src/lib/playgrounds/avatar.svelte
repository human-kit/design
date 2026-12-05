<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic', 'sizes'];

	// No `tone` here: the name gives it, and a name typed in the panel shows that.
	const controls: Control[] = [
		{ type: 'text', name: 'name', default: 'Ana María Ruiz' },
		{ type: 'choice', name: 'size', options: ['sm', 'default', 'lg'], default: 'default' }
	];
</script>

<script lang="ts">
	import * as Avatar from '@registry/ui/avatar';
	import { type AvatarSize } from '@registry/ui/avatar';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Avatar from '$lib/components/ui/avatar';
</${'script'}>

<Avatar.Root name="${values.name}"${props(values, controls, ['name'])} />`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Avatar.Root name={values.name as string} size={values.size as AvatarSize} />
	{/snippet}
</Playground>

<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['outline', 'filled'], default: 'outline' },
		// The keys apart by spaces: one key is written as children, several as `keys`.
		{ type: 'text', name: 'keys', default: 'Ctrl K' }
	];
</script>

<script lang="ts">
	import * as Kbd from '@registry/ui/kbd';
	import { type KbdVariant } from '@registry/ui/kbd';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const split = (text: string) => text.split(/\s+/).filter(Boolean);

	function code(values: Values) {
		const keys = split(values.keys as string);
		const attributes = props(values, controls, ['keys']);
		const tag =
			keys.length > 1
				? `<Kbd.Root${attributes} keys={[${keys.map((key) => `'${key}'`).join(', ')}]} />`
				: `<Kbd.Root${attributes}>${keys[0] ?? ''}</Kbd.Root>`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Kbd from '$lib/components/ui/kbd';
</${'script'}>

<p>Press ${tag} to find a patient.</p>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{@const keys = split(values.keys as string)}
		<p class="text-body text-ink-muted">
			Press
			{#if keys.length > 1}
				<Kbd.Root variant={values.variant as KbdVariant} {keys} />
			{:else}
				<Kbd.Root variant={values.variant as KbdVariant}>{keys[0] ?? ''}</Kbd.Root>
			{/if}
			to find a patient.
		</p>
	{/snippet}
</Playground>

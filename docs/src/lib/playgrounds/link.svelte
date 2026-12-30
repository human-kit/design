<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['default', 'muted'], default: 'default' },
		{ type: 'text', name: 'label', default: 'consent guide' },
		{ type: 'boolean', name: 'external', default: false },
		{ type: 'boolean', name: 'current', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Link from '@registry/ui/link';
	import { type LinkVariant } from '@registry/ui/link';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const href = (values: Values) => (values.external ? 'https://example.org' : '#consent');

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Link from '$lib/components/ui/link';
</${'script'}>

<p>Read the <Link.Root href="${href(values)}"${props(values, controls, ['label'])}>${values.label}</Link.Root> before the visit.</p>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<p class="text-body text-ink-muted">
			Read the
			<Link.Root
				href={href(values)}
				variant={values.variant as LinkVariant}
				external={values.external as boolean}
				current={values.current as boolean}
				disabled={values.disabled as boolean}>{values.label}</Link.Root
			>
			before the visit.
		</p>
	{/snippet}
</Playground>

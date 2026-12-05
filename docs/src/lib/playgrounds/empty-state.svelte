<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['outline', 'filled', 'ghost'],
			default: 'outline'
		},
		{ type: 'choice', name: 'size', options: ['sm', 'default'], default: 'default' },
		{ type: 'text', name: 'title', default: 'No transfers yet' }
	];
</script>

<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as EmptyState from '@registry/ui/empty-state';
	import { type EmptyStateSize, type EmptyStateVariant } from '@registry/ui/empty-state';
	import Plus from '@lucide/svelte/icons/plus';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const DESCRIPTION =
		'Frozen embryo transfers for this patient will appear here once a date is set.';

	function code(values: Values) {
		// `ghost` is the component's default, though the panel starts on `outline`: write it out.
		const variant = values.variant === 'ghost' ? '' : ` variant="${values.variant}"`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as EmptyState from '$lib/components/ui/empty-state';
	import * as Button from '$lib/components/ui/button';
	import Plus from '@lucide/svelte/icons/plus';
</${'script'}>

<EmptyState.Root${variant}${props(values, controls, ['variant', 'title'])} title="${values.title}">
	${DESCRIPTION}
	{#snippet actions()}
		<Button.Root size="sm" icon={Plus}>Schedule a transfer</Button.Root>
	{/snippet}
</EmptyState.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<EmptyState.Root
			class="max-w-md"
			variant={values.variant as EmptyStateVariant}
			size={values.size as EmptyStateSize}
			title={values.title as string}
			actions={schedule}
		>
			{DESCRIPTION}
		</EmptyState.Root>
	{/snippet}
</Playground>

{#snippet schedule()}
	<Button.Root size="sm" icon={Plus}>Schedule a transfer</Button.Root>
{/snippet}

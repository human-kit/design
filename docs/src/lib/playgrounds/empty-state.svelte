<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'variant',
			options: ['ghost', 'outline', 'filled'],
			default: 'ghost'
		},
		{ type: 'choice', name: 'size', options: ['sm', 'default'], default: 'default' },
		{ type: 'text', name: 'title', default: 'No transfers scheduled' }
	];
</script>

<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as EmptyState from '@registry/ui/empty-state';
	import { type EmptyStateSize, type EmptyStateVariant } from '@registry/ui/empty-state';
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import Plus from '@lucide/svelte/icons/plus';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const DESCRIPTION =
		'Frozen embryo transfers for this patient will appear here once a date is set.';

	function code(values: Values) {
		// The table and the list take the small buttons; a page the default ones.
		const size = values.size === 'sm' ? ' size="sm"' : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as EmptyState from '$lib/components/ui/empty-state';
	import * as Button from '$lib/components/ui/button';
	import CalendarClock from '@lucide/svelte/icons/calendar-clock';
	import Plus from '@lucide/svelte/icons/plus';
</${'script'}>

<EmptyState.Root${props(values, controls, ['title'])} title="${values.title}">
	${DESCRIPTION}
	{#snippet icon()}<CalendarClock />{/snippet}
	{#snippet actions()}
		<Button.Root${size} variant="outline" icon={Plus}>Schedule a transfer</Button.Root>
		<Button.Root${size} variant="ghost">Import from file</Button.Root>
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
		>
			{DESCRIPTION}
			{#snippet icon()}<CalendarClock />{/snippet}
			{#snippet actions()}
				{@const size = values.size === 'sm' ? 'sm' : 'default'}
				<Button.Root {size} variant="outline" icon={Plus}>Schedule a transfer</Button.Root>
				<Button.Root {size} variant="ghost">Import from file</Button.Root>
			{/snippet}
		</EmptyState.Root>
	{/snippet}
</Playground>

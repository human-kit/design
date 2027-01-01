<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'presentation',
			options: ['inline', 'auto', 'popover', 'sheet', 'dialog'],
			default: 'inline'
		},
		{
			type: 'choice',
			name: 'selectionMode',
			options: ['single', 'multiple'],
			default: 'single'
		},
		{ type: 'text', name: 'placeholder', default: 'Search tests…' },
		{ type: 'boolean', name: 'autoHighlight', default: true },
		{ type: 'boolean', name: 'disabled', default: false },
		{ type: 'boolean', name: 'readonly', default: false }
	];
</script>

<script lang="ts">
	import * as Autocomplete from '@registry/ui/autocomplete';
	import * as Button from '@registry/ui/button';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const tests = [
		'Blood count',
		'Blood glucose',
		'Cholesterol',
		'Ferritin',
		'Hemoglobin A1c',
		'Liver panel',
		'Thyroid panel',
		'Vitamin D'
	];

	type Way = 'auto' | 'popover' | 'sheet' | 'dialog';

	function contentCode(values: Values) {
		const root = props(values, controls, ['presentation', 'selectionMode', 'placeholder']);
		const list = props(values, controls, [
			'presentation',
			'placeholder',
			'autoHighlight',
			'disabled',
			'readonly'
		]);
		const way = values.presentation === 'auto' ? '' : ` presentation="${values.presentation}"`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Autocomplete from '$lib/components/ui/autocomplete';
	import * as Button from '$lib/components/ui/button';

	const tests = [${tests.map((test) => `'${test}'`).join(', ')}];
</${'script'}>

<Autocomplete.Root${root}>
	<Autocomplete.Content${way} title="Add a test" placeholder="${values.placeholder}">
		{#snippet trigger(props)}
			<Button.Root variant="outline" {...props}>Add a test</Button.Root>
		{/snippet}
		<Autocomplete.List aria-label="Tests"${list}>
			{#each tests as test (test)}
				<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
			{/each}
			<Autocomplete.Empty>No tests match</Autocomplete.Empty>
		</Autocomplete.List>
	</Autocomplete.Content>
</Autocomplete.Root>`;
	}

	function code(values: Values) {
		if (values.presentation !== 'inline') return contentCode(values);
		const root = props(values, controls, ['presentation', 'selectionMode', 'placeholder']);
		const list = props(values, controls, [
			'presentation',
			'placeholder',
			'autoHighlight',
			'disabled',
			'readonly'
		]);
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Autocomplete from '$lib/components/ui/autocomplete';

	const tests = [${tests.map((test) => `'${test}'`).join(', ')}];
</${'script'}>

<div class="bg-surface w-60 rounded-[var(--panel-radius,0.75rem)] shadow-sm">
	<Autocomplete.Root${root}>
		<Autocomplete.Input aria-label="Search tests" placeholder="${values.placeholder}" />
		<Autocomplete.List aria-label="Tests"${list}>
			{#each tests as test (test)}
				<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
			{/each}
			<Autocomplete.Empty>No tests match</Autocomplete.Empty>
		</Autocomplete.List>
	</Autocomplete.Root>
</div>`;
	}
</script>

{#snippet rows(values: Values)}
	<Autocomplete.List
		aria-label="Tests"
		selectionMode={values.selectionMode as 'single' | 'multiple'}
	>
		{#each tests as test (test)}
			<Autocomplete.Item id={test}>{test}</Autocomplete.Item>
		{/each}
		<Autocomplete.Empty>No tests match</Autocomplete.Empty>
	</Autocomplete.List>
{/snippet}

<Playground {controls} {code}>
	{#snippet preview(values)}
		<!-- It has no card of its own: here a card holds it, as a panel or a popover would. -->
		<div
			class={values.presentation === 'inline'
				? 'bg-surface w-60 rounded-[var(--panel-radius,0.75rem)] shadow-sm'
				: ''}
		>
			<!-- Keyed on the mode: the list reads it once for how a press acts, and keeps extra rows. -->
			{#key values.selectionMode}
				<Autocomplete.Root
					autoHighlight={values.autoHighlight as boolean}
					disabled={values.disabled as boolean}
					readonly={values.readonly as boolean}
				>
					{#if values.presentation === 'inline'}
						<Autocomplete.Input
							aria-label="Search tests"
							placeholder={values.placeholder as string}
						/>
						{@render rows(values)}
					{:else}
						<Autocomplete.Content
							presentation={values.presentation as Way}
							title="Add a test"
							placeholder={values.placeholder as string}
						>
							{#snippet trigger(attributes)}
								<Button.Root variant="outline" {...attributes}>Add a test</Button.Root>
							{/snippet}
							{@render rows(values)}
						</Autocomplete.Content>
					{/if}
				</Autocomplete.Root>
			{/key}
		</div>
	{/snippet}
</Playground>

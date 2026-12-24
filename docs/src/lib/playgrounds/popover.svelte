<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { buttonVariantNames } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'placement',
			options: ['bottom-start', 'bottom', 'bottom-end', 'top-start', 'top', 'right', 'left'],
			default: 'bottom-start'
		},
		{
			type: 'choice',
			name: 'variant',
			options: buttonVariantNames,
			default: 'outline'
		},
		{
			type: 'choice',
			name: 'presentation',
			options: ['auto', 'popover', 'sheet'],
			default: 'auto'
		},
		{ type: 'boolean', name: 'nonModal', default: false }
	];
</script>

<script lang="ts">
	import type { ButtonVariant } from '@registry/ui/button';
	import * as Popover from '@registry/ui/popover';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	type Placement =
		'bottom-start' | 'bottom' | 'bottom-end' | 'top-start' | 'top' | 'right' | 'left';

	const DESCRIPTION = 'Fasting from midnight, and the last dose at 10 pm.';

	function code(values: Values) {
		const variant = values.variant !== 'outline' ? ` variant="${values.variant}"` : '';
		const placement = values.placement !== 'bottom-start' ? ` placement="${values.placement}"` : '';
		const nonModal = values.nonModal ? ' nonModal' : '';
		const presentation =
			values.presentation !== 'auto' ? ` presentation="${values.presentation}"` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Popover from '$lib/components/ui/popover';
</${'script'}>

<Popover.Root>
	<Popover.Trigger${variant}>Instructions</Popover.Trigger>
	<Popover.Content${placement}${presentation}${nonModal}>
		<Popover.Header>
			<Popover.Title>Before the retrieval</Popover.Title>
			<Popover.Description>${DESCRIPTION}</Popover.Description>
		</Popover.Header>
	</Popover.Content>
</Popover.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Popover.Root>
			<Popover.Trigger variant={values.variant as ButtonVariant}>Instructions</Popover.Trigger>
			<Popover.Content
				placement={values.placement as Placement}
				presentation={values.presentation as 'auto' | 'popover' | 'sheet'}
				nonModal={values.nonModal as boolean}
			>
				<Popover.Header>
					<Popover.Title>Before the retrieval</Popover.Title>
					<Popover.Description>{DESCRIPTION}</Popover.Description>
				</Popover.Header>
			</Popover.Content>
		</Popover.Root>
	{/snippet}
</Playground>

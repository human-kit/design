<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/**
	 * The demos this playground stands in for: none. Each demo shows a use, the confirmation and
	 * the form, that the panel does not.
	 */
	export const covers: string[] = [];

	const controls: Control[] = [
		{ type: 'choice', name: 'size', options: ['sm', 'md', 'lg', 'xl'], default: 'sm' },
		{ type: 'text', name: 'title', default: 'Archive the cycle?' },
		{
			type: 'choice',
			name: 'presentation',
			options: ['auto', 'dialog', 'sheet'],
			default: 'auto'
		},
		{ type: 'boolean', name: 'showCloseButton', default: true },
		{ type: 'boolean', name: 'shouldCloseOnInteractOutside', default: true }
	];
</script>

<script lang="ts">
	import { buttonVariants } from '@registry/ui/button';
	import * as Dialog from '@registry/ui/dialog';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const DESCRIPTION = 'It leaves the list of active cycles. Its records stay in the history.';

	function code(values: Values) {
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import { buttonVariants } from '$lib/components/ui/button';
	import * as Dialog from '$lib/components/ui/dialog';
</${'script'}>

<Dialog.Root>
	<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Archive</Dialog.Trigger>
	<Dialog.Content${props(values, controls, ['title'])}>
		<Dialog.Header>
			<Dialog.Title>${values.title}</Dialog.Title>
			<Dialog.Description>${DESCRIPTION}</Dialog.Description>
		</Dialog.Header>
		<Dialog.Footer>
			<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
			<Dialog.Close class={buttonVariants({})}>Archive</Dialog.Close>
		</Dialog.Footer>
	</Dialog.Content>
</Dialog.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Dialog.Root>
			<Dialog.Trigger class={buttonVariants({ variant: 'outline' })}>Archive</Dialog.Trigger>
			<Dialog.Content
				size={values.size as Dialog.DialogSize}
				presentation={values.presentation as 'auto' | 'dialog' | 'sheet'}
				showCloseButton={values.showCloseButton as boolean}
				shouldCloseOnInteractOutside={values.shouldCloseOnInteractOutside as boolean}
			>
				<Dialog.Header>
					<Dialog.Title>{values.title}</Dialog.Title>
					<Dialog.Description>{DESCRIPTION}</Dialog.Description>
				</Dialog.Header>
				<Dialog.Footer>
					<Dialog.Close class={buttonVariants({ variant: 'outline' })}>Cancel</Dialog.Close>
					<Dialog.Close class={buttonVariants({})}>Archive</Dialog.Close>
				</Dialog.Footer>
			</Dialog.Content>
		</Dialog.Root>
	{/snippet}
</Playground>

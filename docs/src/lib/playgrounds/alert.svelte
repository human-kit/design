<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['outline', 'soft'], default: 'outline' },
		{
			type: 'choice',
			name: 'tone',
			options: ['neutral', 'info', 'success', 'warning', 'danger'],
			default: 'warning'
		},
		{ type: 'text', name: 'title', default: 'Consent form missing' }
	];
</script>

<script lang="ts">
	import * as Alert from '@registry/ui/alert';
	import { type AlertTone, type AlertVariant } from '@registry/ui/alert';
	import * as Button from '@registry/ui/button';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const TEXT = 'The patient has not signed the consent for the frozen transfer.';

	// The close button works as it does in an app, so the preview needs a way back.
	let shown = $state(true);

	function code(values: Values) {
		const title = values.title ? ` title="${values.title}"` : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Alert from '$lib/components/ui/alert';
	import * as Button from '$lib/components/ui/button';

	let shown = $state(true);
</${'script'}>

{#if shown}
	<Alert.Root${props(values, controls, ['tone', 'title'])} tone="${values.tone}"${title} onDismiss={() => (shown = false)}>
		${TEXT}
		{#snippet actions()}
			<Button.Root size="sm" variant="outline">Send the form</Button.Root>
		{/snippet}
	</Alert.Root>
{/if}`;
	}
</script>

{#snippet sendForm()}
	<Button.Root size="sm" variant="outline">Send the form</Button.Root>
{/snippet}

<Playground {controls} {code}>
	{#snippet preview(values)}
		{#if shown}
			<Alert.Root
				variant={values.variant as AlertVariant}
				tone={values.tone as AlertTone}
				title={(values.title as string) || undefined}
				actions={sendForm}
				onDismiss={() => (shown = false)}
				class="max-w-md"
			>
				{TEXT}
			</Alert.Root>
		{:else}
			<Button.Root size="sm" variant="ghost" onclick={() => (shown = true)}
				>Show it again</Button.Root
			>
		{/if}
	{/snippet}
</Playground>

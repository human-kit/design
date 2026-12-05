<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['outline', 'tint', 'bar'], default: 'outline' },
		{ type: 'choice', name: 'size', options: ['sm', 'default', 'lg'], default: 'default' },
		{
			type: 'choice',
			name: 'tone',
			options: ['neutral', 'info', 'success', 'warning', 'danger'],
			default: 'warning'
		},
		{ type: 'boolean', name: 'action', default: true },
		{ type: 'boolean', name: 'close', default: true },
		{ type: 'text', name: 'title', default: 'Consent form missing' }
	];
</script>

<script lang="ts">
	import * as Alert from '@registry/ui/alert';
	import { type AlertSize, type AlertTone, type AlertVariant } from '@registry/ui/alert';
	import * as Button from '@registry/ui/button';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const TEXT = 'The patient has not signed the consent for the frozen transfer.';

	// The close button works as it does in an app, so the preview needs a way back.
	let shown = $state(true);

	// A large alert takes the default 26px buttons; the others the small ones.
	const buttonSize = (values: Values) => (values.size === 'lg' ? 'default' : 'sm');

	function code(values: Values) {
		const title = values.title ? ` title="${values.title}"` : '';
		const dismiss = values.close ? ' onDismiss={() => (shown = false)}' : '';
		const size = buttonSize(values) === 'sm' ? ' size="sm"' : '';
		// Inside the {#if} of the close, everything sits a tab deeper.
		const t = values.close ? '\t' : '';
		const actions = values.action
			? `
${t}	{#snippet actions()}
${t}		<Button.Root${size} variant="outline">Send the form</Button.Root>
${t}	{/snippet}`
			: '';
		const button = values.action ? "\n\timport * as Button from '$lib/components/ui/button';" : '';
		const state = values.close ? '\n\n\tlet shown = $state(true);' : '';
		const alert = `${t}<Alert.Root${props(values, controls, ['tone', 'title', 'action', 'close'])} tone="${values.tone}"${title}${dismiss}>
${t}	${TEXT}${actions}
${t}</Alert.Root>`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Alert from '$lib/components/ui/alert';${button}${state}
</${'script'}>

${values.close ? `{#if shown}\n${alert}\n{/if}` : alert}`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{#snippet sendForm()}
			<Button.Root size={buttonSize(values)} variant="outline">Send the form</Button.Root>
		{/snippet}
		{#if shown}
			<Alert.Root
				variant={values.variant as AlertVariant}
				size={values.size as AlertSize}
				tone={values.tone as AlertTone}
				title={(values.title as string) || undefined}
				actions={values.action ? sendForm : undefined}
				onDismiss={values.close ? () => (shown = false) : undefined}
				class="max-w-lg"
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

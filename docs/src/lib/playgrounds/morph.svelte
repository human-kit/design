<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'duration',
			options: ['120', '200', '350', '500'],
			default: '200',
			labels: { '120': '120 ms', '200': '200 ms', '350': '350 ms', '500': '500 ms' }
		},
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import * as Alert from '@registry/ui/alert';
	import { type AlertTone, type AlertVariant } from '@registry/ui/alert';
	import * as Button from '@registry/ui/button';
	import * as Morph from '@registry/ui/morph';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	let variant = $state<AlertVariant>('outline');
	let tone = $state<AlertTone>('info');

	const variants: AlertVariant[] = ['outline', 'tint', 'bar'];
	const tones: AlertTone[] = ['info', 'success', 'warning', 'danger'];

	function code(values: Values) {
		const duration = values.duration === '200' ? '' : ` duration={${values.duration}}`;
		const disabled = values.disabled ? ' disabled' : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Alert from '$lib/components/ui/alert';
	import * as Morph from '$lib/components/ui/morph';

	let variant = $state<'outline' | 'tint' | 'bar'>('${variant}');
	let tone = $state<'info' | 'success' | 'warning' | 'danger'>('${tone}');
</${'script'}>

<Morph.Root watch={[variant, tone]}${duration}${disabled}>
	<Alert.Root {variant} {tone} title="Consent form missing">
		The patient has not signed the consent for the frozen transfer.
	</Alert.Root>
</Morph.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<div class="flex w-full max-w-lg flex-col items-center gap-4">
			<div class="flex flex-wrap items-center justify-center gap-2">
				<ToggleGroup.Root
					selectionMode="single"
					disallowEmptySelection
					variant="segment"
					size="sm"
					aria-label="Alert variant"
					bind:value={
						() => [variant], (next) => (variant = (next?.[0] ?? 'outline') as AlertVariant)
					}
				>
					{#each variants as option (option)}
						<ToggleGroup.Item value={option} class="capitalize">{option}</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
				<ToggleGroup.Root
					selectionMode="single"
					disallowEmptySelection
					variant="segment"
					size="sm"
					aria-label="Alert tone"
					bind:value={() => [tone], (next) => (tone = (next?.[0] ?? 'info') as AlertTone)}
				>
					{#each tones as option (option)}
						<ToggleGroup.Item value={option} class="capitalize">{option}</ToggleGroup.Item>
					{/each}
				</ToggleGroup.Root>
			</div>
			<Morph.Root
				watch={[variant, tone]}
				duration={Number(values.duration)}
				disabled={values.disabled as boolean}
			>
				<Alert.Root {variant} {tone} title="Consent form missing">
					The patient has not signed the consent for the frozen transfer.
					{#snippet actions()}
						<Button.Root size="sm" variant="outline">Send the form</Button.Root>
					{/snippet}
				</Alert.Root>
			</Morph.Root>
		</div>
	{/snippet}
</Playground>

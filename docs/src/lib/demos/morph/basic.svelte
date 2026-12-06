<script lang="ts">
	import * as Alert from '@registry/ui/alert';
	import { type AlertVariant } from '@registry/ui/alert';
	import * as Morph from '@registry/ui/morph';
	import * as ToggleGroup from '@registry/ui/toggle-group';

	let variant = $state<AlertVariant>('outline');
</script>

<div class="flex w-full max-w-lg flex-col items-center gap-4">
	<ToggleGroup.Root
		selectionMode="single"
		disallowEmptySelection
		variant="segment"
		size="sm"
		aria-label="Alert variant"
		bind:value={() => [variant], (next) => (variant = (next?.[0] ?? 'outline') as AlertVariant)}
	>
		<ToggleGroup.Item value="outline">Outline</ToggleGroup.Item>
		<ToggleGroup.Item value="tint">Tint</ToggleGroup.Item>
		<ToggleGroup.Item value="bar">Bar</ToggleGroup.Item>
	</ToggleGroup.Root>

	<Morph.Root watch={variant}>
		<Alert.Root {variant} tone="info" title="Consent form missing">
			The patient has not signed the consent for the frozen transfer.
		</Alert.Root>
	</Morph.Root>
</div>

<script lang="ts">
	import * as DescriptionList from '@registry/ui/description-list';
	import { type DescriptionListLayout } from '@registry/ui/description-list';
	import * as Morph from '@registry/ui/morph';
	import * as Toggle from '@registry/ui/toggle';
	import * as ToggleGroup from '@registry/ui/toggle-group';

	let layout = $state<DescriptionListLayout>('horizontal');
	let divided = $state(false);
</script>

<div class="flex w-full max-w-md flex-col items-start gap-4">
	<div class="flex items-center gap-2">
		<ToggleGroup.Root
			selectionMode="single"
			disallowEmptySelection
			variant="segment"
			size="sm"
			aria-label="Layout"
			bind:value={
				() => [layout], (next) => (layout = (next?.[0] ?? 'horizontal') as DescriptionListLayout)
			}
		>
			<ToggleGroup.Item value="horizontal">Horizontal</ToggleGroup.Item>
			<ToggleGroup.Item value="vertical">Vertical</ToggleGroup.Item>
		</ToggleGroup.Root>
		<Toggle.Root variant="outline" size="sm" bind:selected={divided}>Divided</Toggle.Root>
	</div>

	<Morph.Root watch={[layout, divided]}>
		<DescriptionList.Root {layout} {divided} class="w-full">
			<DescriptionList.Item>
				<DescriptionList.Term>Patient</DescriptionList.Term>
				<DescriptionList.Details>Ana María Ruiz</DescriptionList.Details>
			</DescriptionList.Item>
			<DescriptionList.Item>
				<DescriptionList.Term>Protocol</DescriptionList.Term>
				<DescriptionList.Details>Frozen embryo transfer</DescriptionList.Details>
			</DescriptionList.Item>
			<DescriptionList.Item>
				<DescriptionList.Term>Consent</DescriptionList.Term>
				<DescriptionList.Details>Pending signature</DescriptionList.Details>
			</DescriptionList.Item>
		</DescriptionList.Root>
	</Morph.Root>
</div>

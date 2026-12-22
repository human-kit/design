<!-- A fixture for the end-to-end tests, not a page of the docs: the kit's controls in a toolbar,
     with a group that is off. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Toolbar from '@registry/ui/toolbar';
	import * as Button from '@registry/ui/button';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import * as NumberField from '@registry/ui/number-field';
	import * as DatePicker from '@registry/ui/date-picker';
	import * as SearchField from '@registry/ui/search-field';
	import * as Select from '@registry/ui/select';
	import * as Input from '@registry/ui/input';

	let hydrated = $state(false);
	let presses = $state(0);
	onMount(() => (hydrated = true));
</script>

<main class="flex flex-col items-start gap-4 p-8" data-hydrated={hydrated || undefined}>
	<Toolbar.Root variant="outline" aria-label="Report">
		<Button.Root variant="ghost">Print</Button.Root>
		<ToggleGroup.Root selectionMode="multiple" aria-label="Style">
			<ToggleGroup.Item value="bold">Bold</ToggleGroup.Item>
			<ToggleGroup.Item value="italic">Italic</ToggleGroup.Item>
		</ToggleGroup.Root>
		<Toolbar.Separator />
		<Toolbar.Group aria-label="Signed" disabled>
			<Button.Root variant="ghost" onclick={() => presses++}>Delete</Button.Root>
		</Toolbar.Group>
	</Toolbar.Root>
	<button type="button">After</button>
	<!-- Every kind of field, off as a whole and in a group that is off. -->
	{#each ['toolbar', 'group', 'on'] as scope (scope)}
		<Toolbar.Root aria-label="Order by {scope}" disabled={scope === 'toolbar'} data-testid={scope}>
			<Toolbar.Group aria-label="Fields" disabled={scope === 'group'} class="flex-wrap gap-2">
				<Input.Root aria-label="Patient" value="Martina" class="w-28" />
				<SearchField.Root aria-label="Search" value="FIV" class="w-32" />
				<NumberField.Root aria-label="Copies" value={2} class="w-24" />
				<DatePicker.Root aria-label="Day" value="2026-12-22" class="w-40" />
				<Select.Root items={[{ id: 'ars', label: 'Pesos' }]} value="ars" class="w-28">
					<Select.Trigger aria-label="Currency" />
					<Select.Content><Select.Item id="ars">Pesos</Select.Item></Select.Content>
				</Select.Root>
			</Toolbar.Group>
		</Toolbar.Root>
	{/each}
	<output>{presses}</output>
</main>

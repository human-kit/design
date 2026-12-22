<!-- A fixture for the end-to-end tests, not a page of the docs: the kit's controls in a toolbar,
     with a group that is off. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Toolbar from '@registry/ui/toolbar';
	import * as Button from '@registry/ui/button';
	import * as ToggleGroup from '@registry/ui/toggle-group';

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
	<output>{presses}</output>
</main>

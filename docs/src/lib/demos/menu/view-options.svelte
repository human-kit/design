<script lang="ts">
	import Settings2 from '@lucide/svelte/icons/settings-2';
	import * as Menu from '@registry/ui/menu';

	let showPhotos = $state(true);
	let showNotes = $state(false);
	let compact = $state(false);
</script>

<Menu.Root>
	<Menu.Trigger><Settings2 /> View</Menu.Trigger>
	<Menu.Content>
		<Menu.Group>
			<Menu.GroupLabel>Show</Menu.GroupLabel>
			<Menu.CheckboxItem bind:checked={showPhotos}>Photos</Menu.CheckboxItem>
			<Menu.CheckboxItem bind:checked={showNotes}>Notes</Menu.CheckboxItem>
			<Menu.CheckboxItem bind:checked={compact}>Compact rows</Menu.CheckboxItem>
		</Menu.Group>
		<Menu.Separator />
		<Menu.Item>Reset the view</Menu.Item>
	</Menu.Content>
</Menu.Root>

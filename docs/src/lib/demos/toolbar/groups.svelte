<script lang="ts">
	import * as Toolbar from '@registry/ui/toolbar';
	import * as Button from '@registry/ui/button';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import * as Switch from '@registry/ui/switch';
	import Left from '@lucide/svelte/icons/align-left';
	import Center from '@lucide/svelte/icons/align-center';
	import Right from '@lucide/svelte/icons/align-right';
	import Highlighter from '@lucide/svelte/icons/highlighter';
	import Comment from '@lucide/svelte/icons/message-square-plus';

	let align = $state(['left']);
	let selected = $state(false);
</script>

<div class="flex flex-col items-center gap-4">
	<!-- `collapsed` shuts a group, `pill` moves one fill to the choice. -->
	<Toolbar.Root variant="outline" aria-label="Report">
		<Toolbar.Group aria-label="Selection" collapsed={!selected}>
			<Button.Root variant="ghost" size="icon" aria-label="Highlight"><Highlighter /></Button.Root>
			<Button.Root variant="ghost" size="icon" aria-label="Comment"><Comment /></Button.Root>
			<Toolbar.Separator />
		</Toolbar.Group>
		<Toolbar.Group pill aria-label="Alignment">
			<ToggleGroup.Root
				selectionMode="single"
				disallowEmptySelection
				size="icon"
				aria-label="Align"
				bind:value={align}
			>
				<ToggleGroup.Item value="left" aria-label="Align left"><Left /></ToggleGroup.Item>
				<ToggleGroup.Item value="center" aria-label="Align centre"><Center /></ToggleGroup.Item>
				<ToggleGroup.Item value="right" aria-label="Align right"><Right /></ToggleGroup.Item>
			</ToggleGroup.Root>
		</Toolbar.Group>
	</Toolbar.Root>
	<Switch.Root label="Text selected" bind:checked={selected} />
</div>

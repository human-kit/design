<script lang="ts">
	import * as Toolbar from '@registry/ui/toolbar';
	import * as Button from '@registry/ui/button';
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import Bold from '@lucide/svelte/icons/bold';
	import Italic from '@lucide/svelte/icons/italic';
	import Underline from '@lucide/svelte/icons/underline';
	import Undo from '@lucide/svelte/icons/undo-2';
	import Redo from '@lucide/svelte/icons/redo-2';
	import Left from '@lucide/svelte/icons/align-left';
	import Center from '@lucide/svelte/icons/align-center';
	import Right from '@lucide/svelte/icons/align-right';

	let style = $state(['bold']);
	let align = $state(['left']);
</script>

<Toolbar.Root variant="outline" aria-label="Formatting">
	<Toolbar.Group aria-label="History">
		<Button.Root variant="ghost" size="icon" aria-label="Undo"><Undo /></Button.Root>
		<Button.Root variant="ghost" size="icon" aria-label="Redo"><Redo /></Button.Root>
	</Toolbar.Group>
	<Toolbar.Separator />
	<ToggleGroup.Root selectionMode="multiple" size="icon" aria-label="Text style" bind:value={style}>
		<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
		<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
		<ToggleGroup.Item value="underline" aria-label="Underline"><Underline /></ToggleGroup.Item>
	</ToggleGroup.Root>
	<Toolbar.Separator />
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

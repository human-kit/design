<script lang="ts">
	import * as ToggleGroup from '@registry/ui/toggle-group';
	import Bold from '@lucide/svelte/icons/bold';
	import Italic from '@lucide/svelte/icons/italic';
	import Underline from '@lucide/svelte/icons/underline';
</script>

<ToggleGroup.Root
	selectionMode="multiple"
	size="icon"
	defaultValue={['bold']}
	aria-label="Text style"
>
	<ToggleGroup.Item value="bold" aria-label="Bold"><Bold /></ToggleGroup.Item>
	<ToggleGroup.Item value="italic" aria-label="Italic"><Italic /></ToggleGroup.Item>
	<ToggleGroup.Item value="underline" aria-label="Underline"><Underline /></ToggleGroup.Item>
</ToggleGroup.Root>

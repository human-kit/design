<script lang="ts">
	import Bold from '@lucide/svelte/icons/bold';
	import Italic from '@lucide/svelte/icons/italic';
	import Underline from '@lucide/svelte/icons/underline';
	import * as Button from '@registry/ui/button';
	import * as Tooltip from '@registry/ui/tooltip';

	let bold = $state<HTMLButtonElement | null>(null);
	let italic = $state<HTMLButtonElement | null>(null);
	let underline = $state<HTMLButtonElement | null>(null);
</script>

<!-- In a group, one tooltip travels along the toolbar instead of closing and opening again. -->
<Tooltip.Group>
	<div class="flex gap-1">
		<Button.Root variant="ghost" size="icon" aria-label="Bold" bind:element={bold}
			><Bold /></Button.Root
		>
		<Button.Root variant="ghost" size="icon" aria-label="Italic" bind:element={italic}
			><Italic /></Button.Root
		>
		<Button.Root variant="ghost" size="icon" aria-label="Underline" bind:element={underline}
			><Underline /></Button.Root
		>
	</div>
	<Tooltip.Root anchor={bold} text="Bold" shortcut="Ctrl B" />
	<Tooltip.Root anchor={italic} text="Italic" shortcut="Ctrl I" />
	<Tooltip.Root anchor={underline} text="Underline" shortcut="Ctrl U" />
</Tooltip.Group>

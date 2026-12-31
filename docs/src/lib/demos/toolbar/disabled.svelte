<script lang="ts">
	import * as Toolbar from '@registry/ui/toolbar';
	import * as Button from '@registry/ui/button';
	import Printer from '@lucide/svelte/icons/printer';
	import Download from '@lucide/svelte/icons/download';
	import Trash from '@lucide/svelte/icons/trash-2';
</script>

<Toolbar.Root variant="outline" aria-label="Report">
	<Button.Root variant="ghost" size="icon" aria-label="Print"><Printer /></Button.Root>
	<Button.Root variant="ghost" size="icon" aria-label="Download"><Download /></Button.Root>
	<Toolbar.Separator />
	<Toolbar.Group aria-label="Signed report" disabled>
		<Button.Root variant="ghost" size="icon" aria-label="Delete"><Trash /></Button.Root>
		<Button.Root variant="ghost">Edit</Button.Root>
	</Toolbar.Group>
</Toolbar.Root>

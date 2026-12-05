<script lang="ts">
	import * as Button from '@registry/ui/button';
	import Trash from '@lucide/svelte/icons/trash-2';
</script>

<div class="flex flex-wrap items-center gap-3">
	<Button.Root intent="danger">Delete</Button.Root>
	<Button.Root variant="outline" intent="danger">Cancel invoice</Button.Root>
	<Button.Root variant="ghost" intent="danger" size="icon" aria-label="Delete row">
		<Trash />
	</Button.Root>
	<Button.Root variant="link" intent="danger">Discard changes</Button.Root>
</div>

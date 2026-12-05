<script lang="ts">
	import * as Button from '@registry/ui/button';
	import Check from '@lucide/svelte/icons/check';
	import Plus from '@lucide/svelte/icons/plus';
</script>

<div class="flex flex-wrap items-center gap-3">
	<Button.Root icon={Plus}>Add row</Button.Root>
	<Button.Root variant="outline" icon={Plus}>Add row</Button.Root>
	<Button.Root icon={Check} count={12}>Approve</Button.Root>
	<Button.Root variant="outline" size="sm" count={3}>Export</Button.Root>
</div>

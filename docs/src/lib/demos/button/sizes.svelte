<script lang="ts">
	import * as Button from '@registry/ui/button';
	import Plus from '@lucide/svelte/icons/plus';
</script>

<div class="flex flex-col items-center gap-4">
	<div class="flex flex-wrap items-center gap-3">
		<Button.Root size="sm">Small</Button.Root>
		<Button.Root>Default</Button.Root>
		<Button.Root size="lg">Large</Button.Root>
	</div>
	<div class="flex flex-wrap items-center gap-3">
		<Button.Root variant="outline" size="icon-2xs" aria-label="Add"><Plus /></Button.Root>
		<Button.Root variant="outline" size="icon-xs" aria-label="Add"><Plus /></Button.Root>
		<Button.Root variant="outline" size="icon-sm" aria-label="Add"><Plus /></Button.Root>
		<Button.Root variant="outline" size="icon" aria-label="Add"><Plus /></Button.Root>
		<Button.Root variant="outline" size="icon-lg" aria-label="Add"><Plus /></Button.Root>
	</div>
</div>

<script lang="ts">
	import * as Badge from '@registry/ui/badge';
</script>

<!-- Each size in each look: the type, the padding and the height step together. -->
<div class="grid grid-cols-[repeat(3,auto)] items-center justify-center gap-x-4 gap-y-3">
	{#each ['sm', 'default', 'lg'] as const as size (size)}
		<Badge.Root {size}>Approved</Badge.Root>
		<Badge.Root {size} variant="outline">Approved</Badge.Root>
		<Badge.Root {size} variant="text">Approved</Badge.Root>
	{/each}
</div>

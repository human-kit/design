<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as EmptyState from '@registry/ui/empty-state';
	import Plus from '@lucide/svelte/icons/plus';
</script>

<EmptyState.Root variant="outline" title="No transfers scheduled" class="max-w-md">
	Frozen embryo transfers for this patient will appear here once a date is set.
	{#snippet actions()}
		<Button.Root size="sm" icon={Plus}>Schedule a transfer</Button.Root>
	{/snippet}
</EmptyState.Root>

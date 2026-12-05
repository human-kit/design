<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as EmptyState from '@registry/ui/empty-state';
	import SearchX from '@lucide/svelte/icons/search-x';
</script>

<EmptyState.Root title="No patients match “Restrepo”" class="max-w-md">
	Check the spelling, or search by document number instead.
	{#snippet icon()}<SearchX />{/snippet}
	{#snippet actions()}
		<Button.Root size="sm" variant="outline">Clear search</Button.Root>
	{/snippet}
</EmptyState.Root>

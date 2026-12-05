<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import * as OverflowRow from '@registry/ui/overflow-row';

	const tags = ['IVF', 'Frozen transfer', 'Donor eggs', 'PGT-A', 'ICSI', 'Second cycle'];
</script>

<div class="w-72">
	<OverflowRow.Root items={tags} getKey={(tag) => tag} getLabel={(tag) => tag}>
		{#snippet children({ item })}
			<Badge.Root variant="outline" dot={false}>{item}</Badge.Root>
		{/snippet}
	</OverflowRow.Root>
</div>

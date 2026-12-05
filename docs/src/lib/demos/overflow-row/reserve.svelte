<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import * as Button from '@registry/ui/button';
	import * as OverflowRow from '@registry/ui/overflow-row';
	import Plus from '@lucide/svelte/icons/plus';

	const tags = ['IVF', 'Frozen transfer', 'Donor eggs', 'PGT-A', 'ICSI', 'Second cycle'];
</script>

<!-- The button is 26px wide: the row keeps that much of the line, and the gap, for it. -->
<div class="flex w-72 items-center gap-2">
	<OverflowRow.Root items={tags} getKey={(tag) => tag} getLabel={(tag) => tag} reserve={26}>
		{#snippet children({ item })}
			<Badge.Root variant="outline" dot={false}>{item}</Badge.Root>
		{/snippet}
	</OverflowRow.Root>
	<Button.Root variant="ghost" size="icon" aria-label="Add a tag"
		><Plus aria-hidden="true" /></Button.Root
	>
</div>

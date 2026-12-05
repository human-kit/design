<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import * as OverflowRow from '@registry/ui/overflow-row';
	import * as Resizable from '@registry/ui/resizable';

	const cycle = ['IVF', 'ICSI', 'PGT-A', 'Frozen transfer', 'Luteal support', 'Second cycle'];

	let size = $state(40);
</script>

<!-- Drag the divider: the panel narrows, and the row counts what no longer fits. -->
<div class="bg-surface h-32 w-full max-w-xl overflow-hidden rounded-xl shadow-sm">
	<Resizable.Root bind:size min={20} max={80} label="Resize the cycle panel" class="h-full">
		{#snippet start()}
			<div class="text-body text-ink-muted p-3">Calendar</div>
		{/snippet}
		{#snippet end()}
			<div class="flex flex-col gap-2 p-3">
				<span class="text-body text-ink truncate font-medium">Cycle 2 · Ana Gómez</span>
				<div>
					<OverflowRow.Root items={cycle} getKey={(tag) => tag} getLabel={(tag) => tag}>
						{#snippet children({ item })}
							<Badge.Root variant="outline" dot={false}>{item}</Badge.Root>
						{/snippet}
					</OverflowRow.Root>
				</div>
			</div>
		{/snippet}
	</Resizable.Root>
</div>

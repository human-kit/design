<script lang="ts">
	import * as ScrollArea from '@registry/ui/scroll-area';

	const notes = Array.from(
		{ length: 24 },
		(_, i) => `Note ${i + 1}: follow-up after the transfer.`
	);
</script>

<div class="bg-surface w-72 rounded-xl shadow-sm">
	<ScrollArea.Root label="Visit notes" fade class="h-48" contentClass="p-3">
		<ul class="text-body text-ink-muted flex flex-col gap-1.5">
			{#each notes as note (note)}<li>{note}</li>{/each}
		</ul>
	</ScrollArea.Root>
</div>

<script lang="ts">
	import * as ScrollArea from '@registry/ui/scroll-area';
	import * as ScrollEdge from '@registry/ui/scroll-edge';

	const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
	const days = Array.from({ length: 15 }, (_, i) => `${weekdays[i % 5]} ${i + 1}`);
</script>

<div class="bg-surface w-72 rounded-xl shadow-sm">
	<ScrollArea.Root orientation="horizontal" label="Days">
		<div class="flex w-max rounded-[inherit]">
			<ScrollEdge.Root side="left" wash="surface" size="3rem" />
			<ul class="flex gap-2 p-3">
				{#each days as day (day)}
					<li class="bg-hover text-body text-ink rounded-md px-2 py-1 whitespace-nowrap">{day}</li>
				{/each}
			</ul>
			<ScrollEdge.Root side="right" wash="surface" size="3rem" />
		</div>
	</ScrollArea.Root>
</div>

<script lang="ts">
	import * as ScrollArea from '@registry/ui/scroll-area';
</script>

<!-- The header is not the area's: it stands over two of them, which are told its height. -->
<div class="border-line bg-surface relative w-full max-w-md overflow-clip rounded-xl border">
	<div class="text-body absolute inset-x-0 top-0 z-20 grid h-11 grid-cols-2 items-center px-4">
		<p class="text-ink font-semibold">Morning</p>
		<p class="text-ink font-semibold">Afternoon</p>
	</div>
	<div class="grid grid-cols-2">
		{#each ['Morning', 'Afternoon'] as shift (shift)}
			<ScrollArea.Root label={shift} insetTop="2.75rem" wash="surface" class="h-64">
				<ul class="px-4">
					{#each { length: 14 }, i}
						<li class="text-body border-line border-b py-2.5">Visit {i + 1}</li>
					{/each}
				</ul>
			</ScrollArea.Root>
		{/each}
	</div>
</div>

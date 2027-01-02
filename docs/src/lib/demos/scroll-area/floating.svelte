<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as ScrollArea from '@registry/ui/scroll-area';
</script>

<ScrollArea.Root
	label="Waiting list"
	wash="surface"
	class="border-line bg-surface h-72 w-full max-w-sm rounded-xl border"
>
	{#snippet header()}
		<div class="flex items-center justify-between gap-3 px-4 py-3">
			<p class="text-ink font-semibold">Waiting list</p>
			<Button.Root variant="ghost" size="sm">Sort</Button.Root>
		</div>
	{/snippet}
	{#snippet footer()}
		<div class="flex justify-center p-3">
			<Button.Root size="sm">Add a patient</Button.Root>
		</div>
	{/snippet}
	<ul class="px-4">
		{#each { length: 16 }, i}
			<li class="text-body border-line border-b py-2.5">Patient {i + 1}</li>
		{/each}
	</ul>
</ScrollArea.Root>

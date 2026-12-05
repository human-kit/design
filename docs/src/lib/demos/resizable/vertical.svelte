<script lang="ts">
	import * as Badge from '@registry/ui/badge';
	import * as Resizable from '@registry/ui/resizable';
	import * as ScrollArea from '@registry/ui/scroll-area';

	// Follicles by ovary, in millimetres: what the ultrasound measured.
	const follicles = [
		{ side: 'Left ovary', sizes: [18, 17, 16, 14, 12] },
		{ side: 'Right ovary', sizes: [19, 17, 15, 13, 11, 10] }
	];

	const notes = [
		'Good response on day 9: six follicles at 15 mm or more.',
		'Endometrium 9.2 mm, trilaminar.',
		'Keep the dose. Trigger likely on day 11 if the lead follicles pass 18 mm.',
		'Blood test for oestradiol tomorrow at 7:00.'
	];

	let size = $state(55);
</script>

<div class="bg-surface h-80 w-[560px] max-w-full overflow-hidden rounded-xl shadow-sm">
	<Resizable.Root
		bind:size
		orientation="vertical"
		min={25}
		max={80}
		label="Resize the notes"
		class="h-full"
	>
		{#snippet start()}
			<ScrollArea.Root label="Ultrasound" fade class="h-full">
				<div class="flex flex-col gap-3 p-4">
					<div class="flex min-w-0 items-center gap-2">
						<span class="text-body text-ink min-w-0 flex-1 truncate font-medium">
							Ultrasound, 1 December
						</span>
						<Badge.Root tone="blue" class="shrink-0">Day 9</Badge.Root>
					</div>
					{#each follicles as ovary (ovary.side)}
						<div class="flex flex-col gap-1.5">
							<span class="text-small text-ink-subtle">{ovary.side}</span>
							<ul class="flex flex-wrap gap-1.5">
								{#each ovary.sizes as mm, i (i)}
									<li
										class="bg-hover text-small text-ink flex h-6 items-center rounded-md px-2 tabular-nums"
									>
										{mm} mm
									</li>
								{/each}
							</ul>
						</div>
					{/each}
				</div>
			</ScrollArea.Root>
		{/snippet}
		{#snippet end()}
			<div class="flex h-full flex-col">
				<div class="text-small flex h-8 shrink-0 items-center justify-between gap-2 px-4">
					<span class="text-ink font-medium">Notes</span>
					<span class="text-ink-subtle tabular-nums">{Math.round(100 - size)}%</span>
				</div>
				<ScrollArea.Root label="Notes" fade class="min-h-0 flex-1">
					<ul class="text-body text-ink-muted flex flex-col gap-1.5 px-4 pb-4">
						{#each notes as note (note)}<li>{note}</li>{/each}
					</ul>
				</ScrollArea.Root>
			</div>
		{/snippet}
	</Resizable.Root>
</div>

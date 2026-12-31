<script lang="ts">
	import * as Carousel from '@registry/ui/carousel';

	// Drawn colours standing in for photos, so the demo needs no files.
	const rooms = [
		{ name: 'Waiting room', tone: 'bg-(--tone-blue-soft)' },
		{ name: 'Laboratory', tone: 'bg-(--tone-violet-soft)' },
		{ name: 'Transfer room', tone: 'bg-(--tone-pink-soft)' },
		{ name: 'Recovery', tone: 'bg-(--tone-amber-soft)' }
	];
</script>

<Carousel.Root class="max-w-sm" aria-label="The clinic in Rosario">
	<Carousel.Viewport>
		{#each rooms as room (room.name)}
			<Carousel.Item>
				<div
					class="{room.tone} text-heading text-ink grid h-40 place-items-center rounded-[var(--panel-radius,0.75rem)]"
				>
					{room.name}
				</div>
			</Carousel.Item>
		{/each}
	</Carousel.Viewport>
	<Carousel.SlideTriggers thumbnails>
		{#snippet children({ index })}
			<Carousel.SlideTrigger {index}>
				<div class="{rooms[index].tone} h-10 w-14"></div>
			</Carousel.SlideTrigger>
		{/snippet}
	</Carousel.SlideTriggers>
</Carousel.Root>

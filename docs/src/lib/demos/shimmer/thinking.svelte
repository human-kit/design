<script lang="ts">
	import * as Shimmer from '@registry/ui/shimmer';
	import * as Button from '@registry/ui/button';

	let thinking = $state(true);
</script>

<div class="flex w-full max-w-sm flex-col gap-3">
	<!-- The answer is the region the work fills, thus it is the one marked busy. -->
	<article aria-busy={thinking} aria-label="Answer" class="flex flex-col gap-1.5">
		<p class="text-body text-ink">
			Which guards of the Hospital de Clínicas have a free slot this week?
		</p>
		<Shimmer.Root active={thinking}>
			<Shimmer.Indicator />
			<Shimmer.Text>{thinking ? 'Thinking' : 'Thought for'}</Shimmer.Text>
			<Shimmer.Elapsed />
		</Shimmer.Root>
		{#if !thinking}
			<p class="text-body text-ink">Tuesday's and Friday's night guards have one slot each.</p>
		{/if}
	</article>
	<Button.Root
		size="sm"
		variant="outline"
		class="self-start"
		onclick={() => (thinking = !thinking)}
	>
		{thinking ? 'Finish' : 'Ask again'}
	</Button.Root>
</div>

<script lang="ts">
	import * as Collapsible from '@registry/ui/collapsible';

	const variants = ['ghost', 'outline', 'filled'] as const;
</script>

<div class="flex w-80 flex-col gap-4">
	{#each variants as variant (variant)}
		<Collapsible.Root {variant} defaultOpen={variant === 'filled'}>
			<Collapsible.Trigger>Previous cycles</Collapsible.Trigger>
			<Collapsible.Panel>
				Two stimulation cycles in 2025, one transfer. The second cycle was cancelled on day 6 for a
				low response.
			</Collapsible.Panel>
		</Collapsible.Root>
	{/each}
</div>

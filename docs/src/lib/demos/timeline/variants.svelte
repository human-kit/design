<script lang="ts">
	import * as Timeline from '@registry/ui/timeline';
	import FilePenLine from '@lucide/svelte/icons/file-pen-line';

	const variants = ['ghost', 'outline', 'filled'] as const;
</script>

{#snippet signed()}<FilePenLine />{/snippet}

<!-- Three narrow columns: short titles keep each time on its title's line. -->
<div class="grid w-full items-start gap-4 sm:grid-cols-3">
	{#each variants as variant (variant)}
		<Timeline.Root {variant}>
			<Timeline.Item title="Transfer" time="26 Nov" datetime="2026-11-26" tone="green">
				Day 5, 4AA.
			</Timeline.Item>
			<Timeline.Item title="Thaw" time="26 Nov" datetime="2026-11-26" tone="blue" />
			<Timeline.Item title="Consent" time="20 Nov" datetime="2026-11-20" icon={signed} />
		</Timeline.Root>
	{/each}
</div>

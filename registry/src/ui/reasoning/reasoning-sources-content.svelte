<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import type { ComponentProps } from 'svelte';
	import SourceIcon from './reasoning-source-icon.svelte';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';
	import { domainOf, pathOf } from './reasoning-url';

	let {
		forceMount = true,
		class: className,
		children: list,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ReasoningPrimitive.SourcesContent> = $props();

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));
</script>

<ReasoningPrimitive.SourcesContent
	bind:element
	{forceMount}
	class={styles.stepContent()}
	{...restProps}
>
	{#snippet children(state)}
		{#if list}
			{@render list(state)}
		{:else}
			<ul class={styles.sourcesList({ class: className })}>
				{#each state.sources as source (source.url)}
					<li>
						<a class={styles.source()} href={source.url} target="_blank" rel="noreferrer">
							<SourceIcon src={source.favicon} class={styles.sourceFavicon()} />
							<span class={styles.sourceText()}>
								<span class={styles.sourceTitle()} dir="auto">{source.title}</span>
								<span class={styles.sourceUrl()} dir="ltr">
									{domainOf(source.url)}{pathOf(source.url)}
								</span>
							</span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	{/snippet}
</ReasoningPrimitive.SourcesContent>

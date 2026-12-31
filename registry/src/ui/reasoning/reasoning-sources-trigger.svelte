<script lang="ts">
	import { Reasoning as ReasoningPrimitive } from '@human-kit/ui/reasoning';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import type { ComponentProps } from 'svelte';
	import type { ReasoningSource } from '@human-kit/ui/reasoning';
	import SourceIcon from './reasoning-source-icon.svelte';
	import { getReasoningLook, reasoningVariants } from './reasoning-variants';
	import { domainOf } from './reasoning-url';

	type Props = ComponentProps<typeof ReasoningPrimitive.SourcesTrigger> & {
		/** How many chips the row shows before the "+N". */
		max?: number;
	};

	let {
		max = 3,
		class: className,
		children: row,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	/**
	 * A chip a site: two pages of one site share theirs. The "+N" counts the pages that no chip
	 * shown names.
	 */
	function chipsOf(sources: ReasoningSource[]) {
		const chips: [domain: string, source: ReasoningSource][] = [];
		const named = (domain: string) => chips.some(([shown]) => shown === domain);
		for (const source of sources) {
			const domain = domainOf(source.url);
			if (!named(domain) && chips.length < max) chips.push([domain, source]);
		}
		const rest = sources.filter((source) => !named(domainOf(source.url))).length;
		return { chips, rest };
	}

	const look = getReasoningLook();
	const styles = $derived(reasoningVariants(look()));
</script>

<ReasoningPrimitive.SourcesTrigger
	bind:element
	class={styles.sourcesTrigger({ class: className })}
	{...restProps}
>
	{#snippet children(state)}
		{#if row}
			{@render row(state)}
		{:else}
			{@const shown = chipsOf(state.sources)}
			<span class="sr-only">{state.count === 1 ? '1 source' : `${state.count} sources`}</span>
			{#each shown.chips as [domain, source] (domain)}
				<span class={styles.chip()} aria-hidden="true">
					<SourceIcon src={source.favicon} class={styles.favicon()} />
					<span class={styles.domain()} dir="ltr">{domain}</span>
				</span>
			{/each}
			{#if shown.rest > 0}
				<span class={styles.more()} aria-hidden="true">+{shown.rest}</span>
			{/if}
		{/if}
		<ChevronDown
			class={styles.stepChevron({ class: 'group-data-open/reasoning-sources:rotate-180' })}
			aria-hidden="true"
		/>
	{/snippet}
</ReasoningPrimitive.SourcesTrigger>

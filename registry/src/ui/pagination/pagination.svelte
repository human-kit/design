<script lang="ts">
	import { paginationVariants, paginationRange } from './pagination-variants';
	import { useLabels } from '@registry/lib/labels';
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import type { HTMLAttributes } from 'svelte/elements';
	import * as Button from '@registry/ui/button';

	type Props = Omit<HTMLAttributes<HTMLElement>, 'class'> & {
		/** The current page, from 1. */
		page?: number;
		/** How many pages there are. */
		count: number;
		/** Pages shown on each side of the current one. */
		siblings?: number;
		onPageChange?: (page: number) => void;
		/** The names read aloud: the row's, the arrows', and each page's. */
		label?: string;
		previousLabel?: string;
		nextLabel?: string;
		pageLabel?: (page: number) => string;
		class?: string;
	};

	let {
		page = $bindable(1),
		count,
		siblings = 1,
		onPageChange,
		label,
		previousLabel,
		nextLabel,
		pageLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const styles = paginationVariants();
	const places = $derived(paginationRange(page, count, siblings));

	function go(next: number) {
		const clamped = Math.min(Math.max(next, 1), count);
		if (clamped === page) return;
		page = clamped;
		onPageChange?.(clamped);
	}
</script>

<nav
	aria-label={label ?? labels.pagination}
	class={styles.root({ class: className })}
	{...restProps}
>
	<!-- At an end the arrow stays, disabled: a row whose buttons come and go moves under the
		pointer. -->
	<Button.Root
		variant="ghost"
		size="icon"
		class={styles.step()}
		aria-label={previousLabel ?? labels.previousPage}
		disabled={page <= 1}
		onclick={() => go(page - 1)}
	>
		<ChevronLeft aria-hidden="true" />
	</Button.Root>
	<ul class={styles.list()}>
		{#each places as place (place)}
			<li class={styles.place()}>
				{#if typeof place === 'number'}
					<Button.Root
						variant="ghost"
						size="icon"
						class={styles.page()}
						aria-label={(pageLabel ?? labels.page)(place)}
						aria-current={place === page ? 'page' : undefined}
						onclick={() => go(place)}
					>
						{place}
					</Button.Root>
				{:else}
					<span class={styles.ellipsis()} aria-hidden="true"><Ellipsis /></span>
				{/if}
			</li>
		{/each}
	</ul>
	<Button.Root
		variant="ghost"
		size="icon"
		class={styles.step()}
		aria-label={nextLabel ?? labels.nextPage}
		disabled={page >= count}
		onclick={() => go(page + 1)}
	>
		<ChevronRight aria-hidden="true" />
	</Button.Root>
</nav>

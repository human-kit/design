<script lang="ts">
	import { Tabs as TabsPrimitive } from '@human-kit/ui/tabs';
	import { onMount, type ComponentProps } from 'svelte';
	import { getTabsVariant, tabsVariants } from './tabs-variants';
	import { keepInView } from '@registry/lib/keep-in-view';
	import { draggableChip } from '@registry/lib/thumb-drag';

	let {
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof TabsPrimitive.List> = $props();

	const variantOf = getTabsVariant();
	const variant = $derived(variantOf());
	const styles = $derived(tabsVariants({ variant }));

	// The indicator is measured on the client: from then on the picked tab stops drawing its own.
	let ready = $state(false);
	onMount(() => (ready = true));

	$effect(() => (element ? keepInView(element) : undefined));

	// The chip of a segmented set can be dragged from the chosen tab to another.
	$effect(() =>
		variant === 'segment' && element
			? draggableChip(element, '[data-tabs-indicator]', '[role="tab"]')
			: undefined
	);
</script>

<!-- Name the list with `aria-label` when nothing on the page already says what the tabs split. -->
<!-- A segmented set has a box round it for the rail. A line strip has none: a parent that
	measures its children, as a toolbar does, must find the list itself. -->
{#snippet list(listClass: string)}
	<TabsPrimitive.List
		bind:element
		class={listClass}
		data-indicator-ready={ready || undefined}
		{...restProps}
	>
		<TabsPrimitive.Indicator class={styles.indicator()} />
		{@render children?.()}
	</TabsPrimitive.List>
{/snippet}

{#if variant === 'segment'}
	<div class={styles.rail({ class: className })}>{@render list(styles.list())}</div>
{:else}
	{@render list(styles.list({ class: className }))}
{/if}

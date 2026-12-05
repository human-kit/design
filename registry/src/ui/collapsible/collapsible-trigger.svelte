<script lang="ts">
	import { Collapsible as CollapsiblePrimitive } from '@human-kit/ui/collapsible';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import type { ComponentProps } from 'svelte';
	import { collapsibleVariants, getCollapsibleVariant } from './collapsible-variants';

	let {
		class: className,
		children,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof CollapsiblePrimitive.Trigger> = $props();

	const variantOf = getCollapsibleVariant();
	const variant = $derived(variantOf());
	const styles = $derived(collapsibleVariants({ variant }));
</script>

<!-- The chevron sits at the end, pointing down at the panel, and turns over while it is open. -->
<CollapsiblePrimitive.Trigger
	bind:element
	class={styles.trigger({ class: className })}
	{...restProps}
>
	{@render children?.()}
	<ChevronDown class={styles.chevron()} aria-hidden="true" />
</CollapsiblePrimitive.Trigger>

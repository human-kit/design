<script lang="ts" generics="Payload = unknown">
	import { popoverPanel } from '@registry/ui/popover/popover-panel';
	import { cn } from '@registry/lib/utils';
	import { PreviewCard as PreviewCardPrimitive } from '@human-kit/ui/preview-card';
	import type { ComponentProps, Snippet } from 'svelte';

	type Props = Omit<ComponentProps<typeof PreviewCardPrimitive.Content>, 'class' | 'children'> & {
		class?: string;
		/** The card. The snippet gets the `payload` of the link that opened it. */
		children?: Snippet<[{ payload: Payload }]>;
	};

	let {
		class: className,
		placement = 'bottom-start',
		offset = 6,
		element = $bindable(null),
		children: content,
		...restProps
	}: Props = $props();
</script>

<!--
	The popover's panel. Between the links of one text it does not close and open again: it
	slides to the next one.
-->
<PreviewCardPrimitive.Content
	bind:element
	{placement}
	{offset}
	class={cn(
		popoverPanel,
		'data-switching:transition-[top,left] data-switching:duration-200 data-switching:ease-(--ease-out-strong) motion-reduce:transition-none!',
		className
	)}
	{...restProps}
>
	{#snippet children({ payload }: { payload: unknown })}
		{@render content?.({ payload: payload as Payload })}
	{/snippet}
</PreviewCardPrimitive.Content>

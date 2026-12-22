<script lang="ts" generics="Payload = unknown">
	import { getPreviewCardKit } from './context';
	import { holdToPeek } from './motion';
	import { linkVariants } from '@registry/ui/link';
	import { PreviewCard as PreviewCardPrimitive } from '@human-kit/ui/preview-card';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof PreviewCardPrimitive.Trigger>, 'class' | 'payload'> & {
		class?: string;
		/** What the card shows for this link: its content's snippet gets it. */
		payload?: Payload;
	};

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();

	const kit = getPreviewCardKit();

	$effect(() => {
		if (element) return holdToPeek(kit)(element);
	});
</script>

<!--
	A link in a line of text, which stays a link: underlined, the line firm while its card shows.
	A finger that holds it peeks at the card, so the hold neither selects its words nor opens the
	browser's menu.
-->
<PreviewCardPrimitive.Trigger
	bind:element
	class={linkVariants({
		class: [
			'data-[state=open]:decoration-ink data-holding:bg-hover pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none]',
			className
		]
	})}
	{...restProps}
/>

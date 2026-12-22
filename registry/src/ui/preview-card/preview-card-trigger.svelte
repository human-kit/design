<script lang="ts" generics="Payload = unknown">
	import { cn } from '@registry/lib/utils';
	import { PreviewCard as PreviewCardPrimitive } from '@human-kit/ui/preview-card';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof PreviewCardPrimitive.Trigger>, 'class' | 'payload'> & {
		class?: string;
		/** What the card shows for this link: its content's snippet gets it. */
		payload?: Payload;
	};

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();
</script>

<!-- A link in a line of text, which stays a link: underlined, the line firm while its card shows. -->
<PreviewCardPrimitive.Trigger
	bind:element
	class={cn(
		'text-ink decoration-ink/30 hover:decoration-ink focus-visible:shadow-focus data-[state=open]:decoration-ink rounded-[2px] underline decoration-1 underline-offset-[3px] outline-hidden transition-[color,text-decoration-color] duration-150',
		className
	)}
	{...restProps}
/>

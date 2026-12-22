<script lang="ts">
	import { messageListVariants } from './message-list-variants';
	import { buttonVariants } from '@registry/ui/button';
	import { useLabels } from '@registry/lib/labels';
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import { MessageList as MessageListPrimitive } from '@human-kit/ui/message-list';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<
		ComponentProps<typeof MessageListPrimitive.ScrollToLatest>,
		'class' | 'children'
	> & { class?: string };

	let { class: className, element = $bindable(), ...restProps }: Props = $props();

	const labels = useLabels();
	const styles = messageListVariants();
</script>

<!-- A round arrow, with a count on it of the messages not seen. -->
<MessageListPrimitive.ScrollToLatest
	bind:element
	class={buttonVariants({
		variant: 'outline',
		class: styles.latest({
			class: [
				'bg-overlay/80 aspect-square rounded-full px-0 backdrop-blur-xl backdrop-saturate-150',
				className
			]
		})
	})}
	{...restProps}
>
	{#snippet children({ unread }: { unread: number })}
		<ArrowDown aria-hidden="true" />
		{#if unread}
			{#key unread}
				<span class={styles.badge()} data-count={unread} aria-hidden="true"></span>
			{/key}
			<span class="sr-only">{labels.newMessages(unread)}</span>
		{:else}
			<span class="sr-only">{labels.scrollToLatest}</span>
		{/if}
	{/snippet}
</MessageListPrimitive.ScrollToLatest>

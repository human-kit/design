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

<!-- A round arrow; with messages the user has not seen, a pill that counts them. -->
<MessageListPrimitive.ScrollToLatest
	bind:element
	class={buttonVariants({
		variant: 'outline',
		class: styles.latest({
			class: [
				'bg-overlay rounded-full',
				'not-data-unread:aspect-square not-data-unread:px-0',
				className
			]
		})
	})}
	{...restProps}
>
	{#snippet children({ unread }: { unread: number })}
		<ArrowDown aria-hidden="true" />
		{#if unread}
			<span>{labels.newMessages(unread)}</span>
		{:else}
			<span class="sr-only">{labels.scrollToLatest}</span>
		{/if}
	{/snippet}
</MessageListPrimitive.ScrollToLatest>

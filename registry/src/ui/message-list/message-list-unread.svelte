<script lang="ts">
	import { messageListVariants } from './message-list-variants';
	import { useLabels } from '@registry/lib/labels';
	import { getMessageListContext } from '@human-kit/ui/message-list';
	import type { MessageKey } from '@human-kit/ui/message-list';
	import type { HTMLAttributes } from 'svelte/elements';

	// Put one before each item with its message's key: it shows over the first one not seen yet.
	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
		class?: string;
		messageKey: MessageKey;
	};

	let { messageKey, class: className, children, ...restProps }: Props = $props();

	const list = getMessageListContext();
	const labels = useLabels();
	const styles = messageListVariants();
</script>

{#if list?.firstUnreadKey === messageKey}
	<div class={styles.unread({ class: className })} {...restProps}>
		{#if children}{@render children()}{:else}{labels.unreadMessages}{/if}
	</div>
{/if}

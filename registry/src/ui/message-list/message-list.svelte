<script lang="ts">
	import { messageListVariants } from './message-list-variants';
	import { MessageList as MessageListPrimitive } from '@human-kit/ui/message-list';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof MessageListPrimitive.Root>, 'class'> & { class?: string };

	let {
		class: className,
		element = $bindable(),
		context = $bindable(),
		...restProps
	}: Props = $props();

	const styles = messageListVariants();
</script>

<MessageListPrimitive.Root
	bind:element
	bind:context
	class={styles.root({ class: className })}
	{...restProps}
/>

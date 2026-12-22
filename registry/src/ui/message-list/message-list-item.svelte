<script lang="ts">
	import { getFresh } from './fresh';
	import {
		messageListVariants,
		type MessageGroup,
		type MessageVariant
	} from './message-list-variants';
	import { MessageList as MessageListPrimitive } from '@human-kit/ui/message-list';
	import type { ComponentProps, Snippet } from 'svelte';

	type Props = Omit<ComponentProps<typeof MessageListPrimitive.Item>, 'class'> & {
		class?: string;
		/** The box round the message. By default the user's is filled and the others are plain. */
		variant?: MessageVariant;
		/** The user's own message, at the end of the line. */
		own?: boolean;
		/** Where it stands in a run of one author's messages: see `messageGroup`. */
		group?: MessageGroup;
		/** Over the first message of a run: who wrote it, and when. */
		header?: Snippet;
		/** Classes for the box round the message. */
		bodyClass?: string;
	};

	let {
		variant,
		own = false,
		group = 'single',
		header,
		class: className,
		bodyClass,
		children,
		element = $bindable(),
		...restProps
	}: Props = $props();

	const fresh = getFresh();
	const styles = $derived(
		messageListVariants({ variant: variant ?? (own ? 'filled' : 'plain'), own, group })
	);
</script>

<MessageListPrimitive.Item
	bind:element
	class={styles.item({
		class: [
			fresh &&
				'animate-in fade-in slide-in-from-bottom-1 duration-200 ease-(--ease-out-strong) motion-reduce:animate-none',
			className
		]
	})}
	{...restProps}
>
	{#if header && (group === 'single' || group === 'start')}
		<div class={styles.header()}>{@render header()}</div>
	{/if}
	<div class={styles.body({ class: bodyClass })}>{@render children?.()}</div>
</MessageListPrimitive.Item>

<!-- A fixture for the end-to-end tests, not a page of the docs: a long transcript to scroll,
     with buttons that add messages. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as MessageList from '@registry/ui/message-list';

	type Message = { id: number; own: boolean; text: string };

	let messages = $state<Message[]>(
		Array.from({ length: 200 }, (_, index) => ({
			id: index,
			own: index % 5 === 0,
			text: `Message ${index}: follow-up after the transfer.`
		}))
	);
	let hydrated = $state(false);
	onMount(() => (hydrated = true));

	const add = () =>
		messages.push({ id: messages.length, own: false, text: `Message ${messages.length}: new.` });
</script>

<main class="flex w-96 flex-col gap-4 p-8" data-hydrated={hydrated || undefined}>
	<button type="button" onclick={add}>Receive</button>
	<div class="bg-surface flex h-96 flex-col rounded-xl shadow-sm">
		<MessageList.Root class="flex-1">
			<MessageList.Viewport items={messages} isOwn={(m) => m.own} aria-label="Chat" fade>
				{#snippet children(message)}
					<MessageList.Item own={message.own}>{message.text}</MessageList.Item>
				{/snippet}
			</MessageList.Viewport>
			<MessageList.ScrollToLatest />
		</MessageList.Root>
	</div>
</main>

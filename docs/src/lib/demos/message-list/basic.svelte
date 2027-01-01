<script lang="ts">
	import * as MessageList from '@registry/ui/message-list';
	import * as Button from '@registry/ui/button';

	let messages = $state([
		{ id: 1, own: false, text: 'Did the lab send the results?' },
		{ id: 2, own: true, text: 'Not yet. They said before noon.' },
		{ id: 3, own: false, text: 'They are in.' },
		{ id: 4, own: true, text: 'Great, I will call Martina.' }
	]);

	const send = () => messages.push({ id: messages.length + 1, own: true, text: 'On my way.' });
</script>

<div
	class="bg-surface shadow-control flex h-72 w-full max-w-sm flex-col rounded-[var(--panel-radius,0.75rem)]"
>
	<MessageList.Root class="flex-1">
		<MessageList.Viewport items={messages} isOwn={(message) => message.own} aria-label="Chat">
			{#snippet children(message)}
				<MessageList.Item own={message.own}>{message.text}</MessageList.Item>
			{/snippet}
		</MessageList.Viewport>
		<MessageList.ScrollToLatest />
	</MessageList.Root>
	<div class="border-line flex justify-end border-t p-1">
		<Button.Root variant="ghost" onclick={send}>Send a reply</Button.Root>
	</div>
</div>

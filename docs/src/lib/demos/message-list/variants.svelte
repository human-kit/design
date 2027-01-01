<script lang="ts">
	import * as MessageList from '@registry/ui/message-list';

	const messages = [
		{ id: 1, variant: 'plain', own: false, text: 'Plain: no box, for a long answer.' },
		{ id: 2, variant: 'outline', own: false, text: 'Outline: another person.' },
		{ id: 3, variant: 'filled', own: true, text: 'Filled: your own message.' }
	] as const;
</script>

<div
	class="bg-surface shadow-control flex h-64 w-full max-w-sm flex-col rounded-[var(--panel-radius,0.75rem)]"
>
	<MessageList.Root class="flex-1">
		<MessageList.Viewport
			items={[...messages]}
			isOwn={(message) => message.own}
			aria-label="Variants"
		>
			{#snippet children(message)}
				<MessageList.Item own={message.own} variant={message.variant}>
					{message.text}
				</MessageList.Item>
			{/snippet}
		</MessageList.Viewport>
	</MessageList.Root>
</div>

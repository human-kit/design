<script lang="ts">
	import * as MessageList from '@registry/ui/message-list';

	type Message = { id: number; author: string; day: string; time: string; text: string };

	const messages: Message[] = [
		{
			id: 1,
			author: 'Lucía',
			day: 'Yesterday',
			time: '18:02',
			text: 'Did the lab send the results?'
		},
		{
			id: 2,
			author: 'Me',
			day: 'Yesterday',
			time: '18:05',
			text: 'Not yet. They said before noon.'
		},
		{ id: 3, author: 'Lucía', day: 'Today', time: '09:12', text: 'They are in.' },
		{ id: 4, author: 'Lucía', day: 'Today', time: '09:12', text: 'Estradiol is within range.' },
		{
			id: 5,
			author: 'Lucía',
			day: 'Today',
			time: '09:13',
			text: 'Can you call Martina and confirm Thursday?'
		},
		{ id: 6, author: 'Me', day: 'Today', time: '09:20', text: 'Yes, calling now.' },
		{
			id: 7,
			author: 'Me',
			day: 'Today',
			time: '09:31',
			text: 'Confirmed for Thursday at 8:30. She will come fasting.'
		}
	];

	const together = (a: Message, b: Message) => a.author === b.author && a.day === b.day;
</script>

<div class="bg-surface flex h-96 w-full max-w-md flex-col rounded-xl shadow-sm">
	<MessageList.Root class="flex-1">
		<MessageList.Viewport
			items={messages}
			isOwn={(message) => message.author === 'Me'}
			aria-label="Lucía Fernández"
			fade
		>
			{#snippet children(message, index)}
				{#if index === 0 || messages[index - 1].day !== message.day}
					<MessageList.DateSeparator>{message.day}</MessageList.DateSeparator>
				{/if}
				<MessageList.UnreadSeparator messageKey={message.id} />
				<MessageList.Item
					own={message.author === 'Me'}
					variant={message.author === 'Me' ? 'filled' : 'outline'}
					group={MessageList.messageGroup(messages, index, together)}
				>
					{#snippet header()}
						{#if message.author !== 'Me'}<span class="text-ink font-medium">{message.author}</span
							>{/if}
						<span class="tabular-nums">{message.time}</span>
					{/snippet}
					{message.text}
				</MessageList.Item>
			{/snippet}
		</MessageList.Viewport>
		<MessageList.StickyDate>
			{#snippet children(key)}{messages.find((message) => message.id === key)?.day}{/snippet}
		</MessageList.StickyDate>
		<MessageList.ScrollToLatest />
	</MessageList.Root>
</div>

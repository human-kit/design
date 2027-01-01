<script lang="ts">
	import * as MessageList from '@registry/ui/message-list';
	import * as Avatar from '@registry/ui/avatar';
	import * as Spinner from '@registry/ui/spinner';

	type Message = { id: number; own: boolean; day: string; time: string; text: string };

	const lines = [
		'The first scan is booked in Córdoba.',
		'Her consent form is signed.',
		'I sent the medication schedule.',
		'The pharmacy in Rosario has it in stock.',
		'Blood test on Monday at 8:00.',
		'Results look good, same dose.'
	];
	const batch = (from: number, day: string): Message[] =>
		lines.map((text, index) => ({
			id: from + index,
			own: index % 3 === 2,
			day,
			time: `1${index}:10`,
			text
		}));

	let messages = $state([...batch(0, 'Yesterday'), ...batch(6, 'Today')]);
	let pages = $state(0);

	const days = ['Monday', 'Sunday'];
	async function older() {
		await new Promise((resolve) => setTimeout(resolve, 700));
		messages.unshift(...batch(messages[0].id - lines.length, days[pages]));
		pages++;
	}

	const together = (a: Message, b: Message) => a.own === b.own && a.day === b.day;
</script>

<div
	class="bg-surface shadow-control flex h-96 w-full max-w-sm flex-col rounded-[var(--panel-radius,0.75rem)]"
>
	<MessageList.Root class="flex-1">
		<MessageList.Viewport
			items={messages}
			isOwn={(message) => message.own}
			aria-label="Lucía Fernández"
			onReachStart={pages < days.length ? older : undefined}
		>
			{#snippet header()}
				{#if pages < days.length}
					<div class="flex justify-center py-2"><Spinner.Root size="sm" /></div>
				{/if}
			{/snippet}
			{#snippet children(message, index)}
				{#if index === 0 || messages[index - 1].day !== message.day}
					<MessageList.DateSeparator>{message.day}</MessageList.DateSeparator>
				{/if}
				<MessageList.Item
					own={message.own}
					time={message.time}
					group={MessageList.messageGroup(messages, index, together)}
				>
					{#snippet avatar()}
						<Avatar.Root name="Lucía Fernández" size="sm" />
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

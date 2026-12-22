<script lang="ts">
	import * as MessageList from '@registry/ui/message-list';
	import * as Avatar from '@registry/ui/avatar';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';

	type Message = {
		id: number;
		own: boolean;
		day: string;
		time: string;
		text: string;
		typing?: boolean;
	};

	let messages = $state<Message[]>([
		{ id: 1, own: false, day: 'Yesterday', time: '18:02', text: 'Did the lab send the results?' },
		{ id: 2, own: true, day: 'Yesterday', time: '18:05', text: 'Not yet. They said before noon.' },
		{ id: 3, own: false, day: 'Today', time: '09:12', text: 'They are in.' },
		{ id: 4, own: false, day: 'Today', time: '09:12', text: 'Estradiol is within range.' },
		{
			id: 5,
			own: false,
			day: 'Today',
			time: '09:13',
			text: 'Can you call Martina and confirm Thursday?'
		},
		{ id: 6, own: true, day: 'Today', time: '09:20', text: 'Yes, calling now.' },
		{
			id: 7,
			own: true,
			day: 'Today',
			time: '09:31',
			text: 'Confirmed for Thursday at 8:30. She will come fasting.'
		}
	]);

	const together = (a: Message, b: Message) => a.own === b.own && a.day === b.day;
	const now = () =>
		new Date().toLocaleTimeString('es-AR', {
			hour: '2-digit',
			minute: '2-digit',
			hourCycle: 'h23'
		});

	let draft = $state('');
	const answers = ['Perfect, thank you.', 'I will note it in her history.', 'See you there.'];
	let answered = 0;
	let timers: ReturnType<typeof setTimeout>[] = [];
	$effect(() => () => timers.forEach(clearTimeout));

	function push(own: boolean, text: string, typing = false) {
		const id = messages.length + 1;
		messages.push({ id, own, day: 'Today', time: now(), text, typing });
		return id;
	}

	function send(event: SubmitEvent) {
		event.preventDefault();
		const text = draft.trim();
		if (!text) return;
		draft = '';
		push(true, text);
		// The other side writes, and the dots turn into the answer.
		timers.push(
			setTimeout(() => {
				const id = push(false, '', true);
				timers.push(
					setTimeout(() => {
						const reply = messages.find((message) => message.id === id)!;
						reply.text = answers[answered++ % answers.length];
						reply.typing = false;
					}, 2000)
				);
				// Not before the sent one has landed and been read.
			}, 1500)
		);
	}
</script>

<div
	class="bg-surface flex h-[30rem] w-full max-w-md flex-col overflow-hidden rounded-xl shadow-sm"
>
	<MessageList.Root class="flex-1">
		<MessageList.Viewport
			items={messages}
			isOwn={(message) => message.own}
			aria-label="Lucía Fernández"
		>
			{#snippet children(message, index)}
				{#if index === 0 || messages[index - 1].day !== message.day}
					<MessageList.DateSeparator>{message.day}</MessageList.DateSeparator>
				{/if}
				<MessageList.UnreadSeparator messageKey={message.id} />
				<MessageList.Item
					own={message.own}
					time={message.time}
					typing={message.typing}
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

	<!-- A pill to write in, and a round button that comes up once there is something to send. -->
	<form class="flex px-2 pt-1 pb-2" onsubmit={send}>
		<div
			class="bg-surface-sunken flex min-w-0 flex-1 items-center gap-1 rounded-full py-1 ps-3.5 pe-1 has-focus-visible:shadow-[0_0_0_1px_var(--color-ink-subtle)]"
		>
			<input
				bind:value={draft}
				data-message-origin
				aria-label="Message"
				placeholder="Message"
				enterkeyhint="send"
				autocomplete="off"
				class="text-ink placeholder:text-ink-subtle touch:h-8 touch:text-base h-7 min-w-0 flex-1 bg-transparent text-[0.8125rem] outline-hidden"
			/>
			<button
				type="submit"
				aria-label="Send"
				disabled={!draft.trim()}
				class="bg-primary text-on-primary press ease-spring-snappy touch:size-8 grid size-7 shrink-0 cursor-pointer place-items-center rounded-full transition-[scale,opacity] duration-(--duration-spring-snappy) disabled:scale-40 disabled:opacity-0 motion-reduce:transition-none"
			>
				<ArrowUp class="size-4" aria-hidden="true" />
			</button>
		</div>
	</form>
</div>

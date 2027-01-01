<script lang="ts">
	import * as MessageList from '@registry/ui/message-list';
	import * as Button from '@registry/ui/button';

	type Message = { id: number; role: 'user' | 'assistant'; text: string };

	const answer =
		'The last three visits show a steady rise in estradiol and two follicles leading on the right side. Nothing suggests a risk of overstimulation, so the plan can stay as it is until the next scan.';

	let messages = $state<Message[]>([
		{ id: 1, role: 'user', text: 'Summarise the stimulation of this cycle.' },
		{ id: 2, role: 'assistant', text: answer }
	]);
	let streaming = $state(false);
	let timer: ReturnType<typeof setInterval>;

	function ask() {
		const id = messages.length;
		messages.push({ id: id + 1, role: 'user', text: 'And compared with the cycle before?' });
		messages.push({ id: id + 2, role: 'assistant', text: '' });
		const words = answer.split(' ');
		let at = 0;
		streaming = true;
		timer = setInterval(() => {
			messages[messages.length - 1].text += `${words[at]} `;
			if (++at === words.length) {
				clearInterval(timer);
				streaming = false;
			}
		}, 80);
	}

	$effect(() => () => clearInterval(timer));
</script>

<div
	class="bg-surface flex h-96 w-full max-w-md flex-col rounded-[var(--panel-radius,0.75rem)] shadow-sm"
>
	<MessageList.Root class="flex-1">
		<MessageList.Viewport
			items={messages}
			isOwn={(message) => message.role === 'user'}
			anchor="start"
			{streaming}
			aria-label="Assistant"
		>
			{#snippet children(message)}
				<MessageList.Item
					own={message.role === 'user'}
					variant={message.role === 'user' ? 'filled' : 'plain'}>{message.text}</MessageList.Item
				>
			{/snippet}
		</MessageList.Viewport>
		<MessageList.ScrollToLatest />
	</MessageList.Root>
	<div class="border-line flex justify-end border-t p-1">
		<Button.Root variant="ghost" disabled={streaming} onclick={ask}>Ask again</Button.Root>
	</div>
</div>

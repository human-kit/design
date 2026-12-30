<script lang="ts">
	import * as MessageList from '@registry/ui/message-list';
	import * as Avatar from '@registry/ui/avatar';
	import * as Spinner from '@registry/ui/spinner';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import { field } from '@registry/lib/field-recipe';

	type Message = {
		id: number;
		own: boolean;
		day: string;
		time: string;
		text: string;
		typing?: boolean;
	};

	let messages = $state<Message[]>([
		{
			id: -5,
			own: false,
			day: 'Yesterday',
			time: '17:40',
			text: 'Julieta’s transfer is on Friday.'
		},
		{
			id: -4,
			own: true,
			day: 'Yesterday',
			time: '17:44',
			text: 'Right. I booked the room for 10:00.'
		},
		{ id: -3, own: false, day: 'Yesterday', time: '17:45', text: 'Can the embryologist make it?' },
		{
			id: -2,
			own: true,
			day: 'Yesterday',
			time: '17:51',
			text: 'Yes, she confirmed this morning.'
		},
		{
			id: -1,
			own: true,
			day: 'Yesterday',
			time: '17:52',
			text: 'I also sent Julieta the instructions.'
		},
		{ id: 0, own: false, day: 'Yesterday', time: '17:58', text: 'Great, one thing less.' },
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

	// With `older`, reaching the start brings the days before, as a server would.
	let { older = false }: { older?: boolean } = $props();

	const earlier = [
		'The first scan is booked in Córdoba.',
		'Her consent form is signed.',
		'I sent the medication schedule.',
		'The pharmacy in Rosario has it in stock.',
		'Blood test on Monday at 8:00.',
		'Results look good, same dose.',
		'The embryologist can do Thursday.',
		'She asked about the travel from Salta.',
		'I told her to come fasting.',
		'The room is free at 10:00.',
		'Her partner will come too.',
		'Added to the calendar.'
	];
	let pages = $state(0);
	async function loadOlder() {
		await new Promise((done) => setTimeout(done, 900));
		const day = ['Monday', 'Sunday', 'Saturday'][pages++];
		const first = messages[0].id;
		messages.unshift(
			...Array.from({ length: 12 }, (_, index) => ({
				id: first - 12 + index,
				own: index % 3 === 2,
				day,
				time: `${10 + Math.floor(index / 2)}:${index % 2 ? '40' : '10'}`,
				text: earlier[index % earlier.length]
			}))
		);
	}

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
		const id = messages[messages.length - 1].id + 1;
		messages.push({ id, own, day: 'Today', time: now(), text, typing });
		return id;
	}

	// As tall as what is written, up to its maximum.
	function grow(node: HTMLTextAreaElement) {
		void draft;
		node.style.height = 'auto';
		node.style.height = `${node.scrollHeight}px`;
	}

	function enter(event: KeyboardEvent) {
		if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
		event.preventDefault();
		(event.currentTarget as HTMLTextAreaElement).form!.requestSubmit();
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
			onReachStart={older && pages < 3 ? loadOlder : undefined}
		>
			{#snippet header()}
				{#if older && pages < 3}
					<div class="flex justify-center py-2"><Spinner.Root size="sm" /></div>
				{/if}
			{/snippet}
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

		<!-- The kit's filled field, over an opaque surface so it reads with a bubble behind it. -->
		<MessageList.Footer class="px-2 pt-1 pb-2">
			<form class="bg-surface touch:rounded-[1.25rem] rounded-[1.125rem]" onsubmit={send}>
				<div
					class={[
						field.box.within,
						field.looks.within.filled,
						// In dark the field's grey is too faint over content: the incoming bubbles' instead.
						'dark:bg-hover',
						'flex min-w-0 items-end gap-1 rounded-[inherit] p-1'
					]}
				>
					<textarea
						bind:value={draft}
						{@attach grow}
						data-message-origin
						rows="1"
						aria-label="Message"
						placeholder="Message"
						enterkeyhint="send"
						onkeydown={enter}
						class="text-ink placeholder:text-ink-subtle touch:py-1.5 touch:text-base/5 max-h-28 min-w-0 flex-1 resize-none bg-transparent py-1 ps-2.5 text-[0.8125rem]/5 outline-hidden"
					></textarea>
					<button
						type="submit"
						aria-label="Send"
						disabled={!draft.trim()}
						class="bg-primary text-on-primary press ease-spring-snappy data-focus-visible:shadow-focus focus-visible:shadow-focus touch:size-8 grid size-7 shrink-0 cursor-pointer place-items-center rounded-full outline-hidden transition-[scale,opacity] duration-(--duration-spring-snappy) disabled:scale-40 disabled:opacity-0 motion-reduce:transition-none"
					>
						<ArrowUp class="size-4" aria-hidden="true" />
					</button>
				</div>
			</form>
		</MessageList.Footer>
	</MessageList.Root>
</div>

<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{ type: 'choice', name: 'own', options: ['filled', 'outline', 'plain'], default: 'filled' },
		{ type: 'choice', name: 'others', options: ['plain', 'filled', 'outline'], default: 'outline' },
		{ type: 'boolean', name: 'grouped', default: true },
		{ type: 'boolean', name: 'fade', default: true }
	];
</script>

<script lang="ts">
	import * as MessageList from '@registry/ui/message-list';
	import { type MessageVariant } from '@registry/ui/message-list';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	type Message = { id: number; own: boolean; text: string };

	const messages: Message[] = [
		{ id: 1, own: false, text: 'Good morning, the results are in.' },
		{ id: 2, own: false, text: 'All within range.' },
		{ id: 3, own: true, text: 'Great, thank you.' },
		{ id: 4, own: true, text: 'I will tell Martina today.' },
		{ id: 5, own: false, text: 'Remind her to come fasting on Thursday.' }
	];
	const together = (a: Message, b: Message) => a.own === b.own;

	function code(values: Values) {
		const fade = values.fade ? '' : ' fade={false}';
		const group = values.grouped
			? '\n\t\t\t\tgroup={MessageList.messageGroup(messages, index, (a, b) => a.own === b.own)}'
			: '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as MessageList from '$lib/components/ui/message-list';
</${'script'}>

<MessageList.Root class="h-96">
	<MessageList.Viewport items={messages} isOwn={(message) => message.own} aria-label="Chat"${fade}>
		{#snippet children(message, index)}
			<MessageList.Item
				own={message.own}
				variant={message.own ? '${values.own}' : '${values.others}'}${group}
			>
				{message.text}
			</MessageList.Item>
		{/snippet}
	</MessageList.Viewport>
	<MessageList.ScrollToLatest />
</MessageList.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<div class="bg-surface flex h-72 w-80 flex-col rounded-[var(--panel-radius,0.75rem)] shadow-sm">
			<MessageList.Root class="flex-1">
				<MessageList.Viewport
					items={messages}
					isOwn={(message) => message.own}
					aria-label="Chat"
					fade={values.fade as boolean}
				>
					{#snippet children(message, index)}
						<MessageList.Item
							own={message.own}
							variant={(message.own ? values.own : values.others) as MessageVariant}
							group={values.grouped
								? MessageList.messageGroup(messages, index, together)
								: 'single'}
						>
							{message.text}
						</MessageList.Item>
					{/snippet}
				</MessageList.Viewport>
				<MessageList.ScrollToLatest />
			</MessageList.Root>
		</div>
	{/snippet}
</Playground>

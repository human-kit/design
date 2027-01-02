import { rx, sv, svn } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 10,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Send a reply' },
		result: { count: '[data-bench-probe="message"]' }
	},
	hk: {
		imports: [ns('Button', 'button'), ns('MessageList', 'message-list')],
		script: `let messages = $state(
	Array.from({ length: 30 }, (_, id) => ({ id, own: id % 2 === 1, text: \`Message number \${id + 1} about the lab results.\` }))
);
const send = () => messages.push({ id: messages.length, own: true, text: 'On my way.' });`,
		markup: `<div class="bg-surface flex h-72 w-full max-w-sm flex-col rounded-xl">
	<MessageList.Root class="flex-1">
		<MessageList.Viewport items={messages} isOwn={(message) => message.own} aria-label="Chat {tick}">
			{#snippet children(message)}
				<MessageList.Item own={message.own}><span data-bench-probe="message">{message.text}</span></MessageList.Item>
			{/snippet}
		</MessageList.Viewport>
		<MessageList.ScrollToLatest />
	</MessageList.Root>
	<Button.Root variant="ghost" onclick={send}>Send a reply</Button.Root>
</div>`
	},
	'shadcn-svelte': {
		imports: [sv('Bubble', 'bubble'), sv('Message', 'message'), sv('MessageScroller', 'message-scroller'), svn('Button', 'button')],
		script: `let messages = $state(
	Array.from({ length: 30 }, (_, id) => ({ id, own: id % 2 === 1, text: \`Message number \${id + 1} about the lab results.\` }))
);
const send = () => messages.push({ id: messages.length, own: true, text: 'On my way.' });`,
		markup: `<div class="flex h-72 w-full max-w-sm flex-col rounded-xl">
	<MessageScroller.Provider>
		<MessageScroller.Root class="flex-1">
			<MessageScroller.Viewport aria-label="Chat {tick}">
				<MessageScroller.Content>
					{#each messages as message (message.id)}
						<MessageScroller.Item messageId={String(message.id)} scrollAnchor={message.own}>
							<Message.Root align={message.own ? 'end' : 'start'}>
								<Message.Content>
									<Bubble.Root variant={message.own ? 'default' : 'muted'}>
										<Bubble.Content><span data-bench-probe="message">{message.text}</span></Bubble.Content>
									</Bubble.Root>
								</Message.Content>
							</Message.Root>
						</MessageScroller.Item>
					{/each}
				</MessageScroller.Content>
			</MessageScroller.Viewport>
			<MessageScroller.Button />
		</MessageScroller.Root>
	</MessageScroller.Provider>
	<Button variant="ghost" onclick={send}>Send a reply</Button>
</div>`
	},
	'shadcn-react': {
		imports: [rx('Bubble, BubbleContent', 'bubble'), rx('Message, MessageContent', 'message'), rx('MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport', 'message-scroller'), rx('Button', 'button')],
		module: `const thread = Array.from({ length: 30 }, (_, id) => ({ id, own: id % 2 === 1, text: \`Message number \${id + 1} about the lab results.\` }));`,
		hooks: `const [messages, setMessages] = useState(thread);
const send = () => setMessages((all) => [...all, { id: all.length, own: true, text: 'On my way.' }]);`,
		markup: `<div className="flex h-72 w-full max-w-sm flex-col rounded-xl">
	<MessageScrollerProvider>
		<MessageScroller className="flex-1">
			<MessageScrollerViewport aria-label={\`Chat \${tick}\`}>
				<MessageScrollerContent>
					{messages.map((message) => (
						<MessageScrollerItem key={message.id} messageId={String(message.id)} scrollAnchor={message.own}>
							<Message align={message.own ? 'end' : 'start'}>
								<MessageContent>
									<Bubble variant={message.own ? 'default' : 'muted'}>
										<BubbleContent><span data-bench-probe="message">{message.text}</span></BubbleContent>
									</Bubble>
								</MessageContent>
							</Message>
						</MessageScrollerItem>
					))}
				</MessageScrollerContent>
			</MessageScrollerViewport>
			<MessageScrollerButton />
		</MessageScroller>
	</MessageScrollerProvider>
	<Button variant="ghost" onClick={send}>Send a reply</Button>
</div>`
	},
	mui: { na: 'MUI ships no message list; MUI X Chat is a paid preview.' }
};

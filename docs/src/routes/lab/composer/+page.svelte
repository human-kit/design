<!--
	A fixture for the end-to-end tests, not a page of the docs: a chat composer with mentions and
	images (its toolbar below the text, above it with `?toolbar=top`, or, with `?toolbar=loose`, none: a link button on its own), a comment box with its toolbar above, a filled one with every format, a disabled one
	and, with `?docked`, a chat that fills the screen with its composer at the foot.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { fromMarkdown, toMarkdown } from '@human-kit/ui/composer/markdown';
	import * as Composer from '@registry/ui/composer';
	import type {
		ComposerContext,
		ComposerSize,
		ComposerSubmitDetail,
		ComposerSubmitOn,
		ComposerValue,
		ComposerVariant
	} from '@registry/ui/composer';
	import * as Mention from '@registry/ui/mention';

	const team = [
		{ id: 'lfernandez', label: 'Lucía Fernández', role: 'Design' },
		{ id: 'mgimenez', label: 'Martín Giménez', role: 'Engineering' },
		{ id: 'spereyra', label: 'Sofía Pereyra', role: 'Product' },
		{ id: 'tacosta', label: 'Tomás Acosta', role: 'Engineering' }
	];
	const tags = [
		{ id: 'release', label: 'release' },
		{ id: 'billing', label: 'billing' }
	];
	const triggers = [
		{ char: '@', items: team },
		{ char: '#', items: tags, tone: 'green' as const }
	];

	const RICH = `Hola @[Lucía Fernández](lfernandez), the **release** notes are *almost* ready: ~~Friday~~ Monday. Run \`pnpm build\` first, and see the [changelog](https://human-kit.com).

- Check the copy with #[billing](billing)
- Ask @[Martín Giménez](mgimenez) for the numbers
  - Twice, the totals moved

1. Draft
2. Review
3. Publish

> Ship it when the numbers add up.

\`\`\`
pnpm changeset
pnpm build
\`\`\`

![Sierras de Córdoba](/composer/sierras.png)`;

	// Uploads that a test can hold open (`?upload=hold`) to look at their progress, or that end in
	// a moment. The URL stands in for what a server would return.
	let hold = false;
	// `?upload=fail` refuses each file once: its retry goes through.
	let fail = false;
	const failed = new WeakSet<File>();
	let release: (() => void)[] = [];
	function upload(
		file: File,
		{ onProgress, signal }: { onProgress: (p: number) => void; signal: AbortSignal }
	) {
		return new Promise<string>((resolve, reject) => {
			if (fail && !failed.has(file)) {
				failed.add(file);
				reject(new Error('refused'));
				return;
			}
			let progress = 0;
			const finish = () => resolve(URL.createObjectURL(file));
			const timer = setInterval(() => {
				progress = Math.min(hold ? 0.42 : 1, progress + 0.21);
				onProgress(progress);
				if (progress >= 1) {
					clearInterval(timer);
					finish();
				}
			}, 60);
			if (hold) release.push(() => (clearInterval(timer), onProgress(1), finish()));
			signal.addEventListener('abort', () => {
				clearInterval(timer);
				reject(signal.reason);
			});
		});
	}

	type Message = { value: ComposerValue; images: string[] };
	let sent = $state<Message[]>([]);
	let submits = $state(0);
	let chat = $state<ComposerContext>();
	let chatValue = $state<ComposerValue>();
	let comment = $state<ComposerValue>();
	let commentSubmits = $state(0);

	function send(detail: ComposerSubmitDetail) {
		submits += 1;
		if (detail.isEmpty && detail.attachments.length === 0) return;
		sent.push({
			value: detail.value,
			images: detail.attachments.flatMap((file) => (file.url ? [file.url] : []))
		});
		chat?.clear();
	}

	let variant = $state<ComposerVariant>('default');
	let size = $state<ComposerSize>('default');
	let submitOn = $state<ComposerSubmitOn>('enter');
	let docked = $state(false);
	// `?toolbar=top` puts the chat's toolbar above its text, with only the buttons in the bar;
	// `?toolbar=loose` leaves it out, with the link button straight under the composer.
	let toolbar = $state('bottom');
	// `?inline` puts the chat's images in its text, with no `Composer.Attachments`.
	let inline = $state(false);
	let hydrated = $state(false);
	onMount(() => {
		const params = new URLSearchParams(location.search);
		variant = (params.get('variant') as ComposerVariant) ?? variant;
		size = (params.get('size') as ComposerSize) ?? size;
		submitOn = (params.get('submitOn') as ComposerSubmitOn) ?? submitOn;
		docked = params.has('docked');
		inline = params.has('inline');
		toolbar = params.get('toolbar') ?? toolbar;
		hold = params.get('upload') === 'hold';
		fail = params.get('upload') === 'fail';
		Object.assign(window, {
			finishUploads: () => {
				for (const done of release) done();
				release = [];
			}
		});
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet suggestions()}
	<Mention.Popup>
		<Mention.Empty />
		<Mention.List aria-label="Team">
			{#snippet children(item)}
				<Mention.Item {item} description={'role' in item ? item.role : undefined}
					>{item.label}</Mention.Item
				>
			{/snippet}
		</Mention.List>
	</Mention.Popup>
{/snippet}

{#snippet chatBox()}
	<Mention.Root {triggers}>
		<Composer.Root
			bind:context={chat}
			bind:value={chatValue}
			{variant}
			{size}
			{submitOn}
			{docked}
			{upload}
			attachmentMode={inline ? 'inline' : 'attachments'}
			placeholder="Message #general"
			onSubmit={send}
		>
			{#if toolbar === 'top'}
				<Composer.Toolbar>
					<Composer.Formats />
				</Composer.Toolbar>
			{/if}
			<Composer.Content aria-label="Message" maxRows={8} />
			<Composer.Mention />
			{#if !inline}
				<Composer.Attachments />
			{/if}
			{#if toolbar === 'loose'}
				<Composer.Link />
			{/if}
			<Composer.Bar>
				{#if toolbar === 'bottom'}
					<Composer.Toolbar>
						<Composer.Formats />
					</Composer.Toolbar>
				{/if}
				<Composer.Actions>
					<Composer.UploadTrigger />
					<Composer.Send />
				</Composer.Actions>
			</Composer.Bar>
		</Composer.Root>
		{@render suggestions()}
	</Mention.Root>
{/snippet}

{#if docked}
	<main
		id="main"
		class="bg-canvas flex h-dvh flex-col"
		data-hydrated={hydrated || undefined}
		data-testid="docked"
	>
		<div class="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-y-auto p-3">
			<Composer.Prose value={fromMarkdown('Can you send me the **numbers** for Friday?')} />
			<Composer.Prose
				value={fromMarkdown('Sure, @[Sofía Pereyra](spereyra): they are in the deck.')}
			/>
			{#each sent as message, index (index)}
				<Composer.Prose value={message.value} data-testid="sent" />
			{/each}
		</div>
		<div class="shrink-0 p-2">
			{@render chatBox()}
		</div>
	</main>
{:else}
	<main
		id="main"
		class="flex flex-col gap-8 p-6 pb-[60vh] sm:p-8"
		data-hydrated={hydrated || undefined}
	>
		<section class="flex w-full max-w-lg flex-col gap-2">
			<div class="flex flex-col gap-2" data-testid="thread">
				{#each sent as message, index (index)}
					<div class="px-2" data-testid="sent">
						<Composer.Prose value={message.value} />
						{#each message.images as src (src)}
							<img {src} alt="" class="mt-1 h-16 rounded-md" />
						{/each}
					</div>
				{/each}
			</div>
			{@render chatBox()}
			<output data-testid="submits">{submits}</output>
			<pre data-testid="chat-markdown" class="text-small whitespace-pre-wrap">{chatValue
					? toMarkdown(chatValue)
					: ''}</pre>
		</section>

		<section class="flex w-full max-w-lg flex-col gap-2">
			<Composer.Root
				bind:value={comment}
				{variant}
				{size}
				submitOn="mod+enter"
				placeholder="Leave a comment"
				onSubmit={() => (commentSubmits += 1)}
			>
				<Composer.Toolbar>
					<Composer.Formats history />
				</Composer.Toolbar>
				<Composer.Content aria-label="Comment" minRows={3} />
			</Composer.Root>
			<output data-testid="comment-submits">{commentSubmits}</output>
			<pre data-testid="comment-markdown" class="text-small whitespace-pre-wrap">{comment
					? toMarkdown(comment)
					: ''}</pre>
			<pre data-testid="comment-json" class="hidden">{JSON.stringify(comment ?? null)}</pre>
		</section>

		<section class="flex w-full max-w-lg flex-col gap-2">
			<Mention.Root {triggers}>
				<Composer.Root defaultValue={fromMarkdown(RICH)} {variant} {size}>
					<Composer.Toolbar>
						<Composer.Formats />
					</Composer.Toolbar>
					<Composer.Content aria-label="Rich comment" maxRows={30} />
				</Composer.Root>
			</Mention.Root>
		</section>

		<section class="flex w-full max-w-lg flex-col gap-2">
			<Composer.Root
				disabled
				{variant}
				{size}
				defaultValue={fromMarkdown('A closed thread: **no more** replies.')}
			>
				<Composer.Content aria-label="Disabled comment" />
				<Composer.Bar>
					<Composer.Toolbar>
						<Composer.Formats />
					</Composer.Toolbar>
					<Composer.Actions>
						<Composer.Send />
					</Composer.Actions>
				</Composer.Bar>
			</Composer.Root>
		</section>

		<section class="flex w-full max-w-lg flex-col gap-2">
			<Composer.Root invalid {variant} {size} placeholder="Required">
				<Composer.Content aria-label="Invalid comment" />
			</Composer.Root>
		</section>

		<section class="w-full max-w-lg px-2" data-testid="prose">
			<Mention.Root {triggers}>
				<Composer.Prose value={fromMarkdown(RICH)} {size} />
			</Mention.Root>
		</section>
	</main>
{/if}

<script lang="ts">
	import { fromMarkdown } from '@human-kit/ui/composer/markdown';
	import * as Avatar from '@registry/ui/avatar';
	import * as Composer from '@registry/ui/composer';
	import * as Mention from '@registry/ui/mention';
	import type {
		ComposerContext,
		ComposerSubmitDetail,
		ComposerUpload,
		ComposerValue
	} from '@registry/ui/composer';

	const team = [
		{ id: 'lfernandez', label: 'Lucía Fernández', role: 'Design' },
		{ id: 'mgimenez', label: 'Martín Giménez', role: 'Engineering' },
		{ id: 'spereyra', label: 'Sofía Pereyra', role: 'Product' },
		{ id: 'tacosta', label: 'Tomás Acosta', role: 'Engineering' },
		{ id: 'vromero', label: 'Valentina Romero', role: 'Support' }
	];

	type Message = { author: string; value: ComposerValue; images: string[] };
	let thread = $state<Message[]>([
		{
			author: 'Sofía Pereyra',
			value: fromMarkdown('Is the **Córdoba** clinic open on the 24th?'),
			images: []
		}
	]);
	let composer = $state<ComposerContext>();

	// Stands in for a request to your storage: it reports its progress and returns the URL.
	const upload: ComposerUpload = (file, { onProgress, signal }) =>
		new Promise((resolve, reject) => {
			let sent = 0;
			const timer = setInterval(() => {
				sent = Math.min(1, sent + 0.2);
				onProgress(sent);
				if (sent === 1) {
					clearInterval(timer);
					resolve(URL.createObjectURL(file));
				}
			}, 150);
			signal.addEventListener('abort', () => (clearInterval(timer), reject(signal.reason)));
		});

	function send({ value, isEmpty, attachments }: ComposerSubmitDetail) {
		if (isEmpty && attachments.length === 0) return;
		const images = attachments.flatMap((file) => (file.url ? [file.url] : []));
		thread.push({ author: 'Agustín Delgado', value, images });
		composer?.clear();
	}
</script>

<div class="flex w-full max-w-md flex-col gap-3">
	<ul class="flex flex-col gap-3" aria-label="Messages">
		{#each thread as message, index (index)}
			<li class="flex gap-2">
				<Avatar.Root name={message.author} size="sm" decorative />
				<div class="flex min-w-0 flex-col gap-1">
					<span class="text-small text-ink font-medium">{message.author}</span>
					<Mention.Root triggers={[{ char: '@' }]}>
						<Composer.Prose value={message.value} />
					</Mention.Root>
					{#each message.images as src (src)}
						<img {src} alt="" class="max-h-32 w-fit rounded-md" />
					{/each}
				</div>
			</li>
		{/each}
	</ul>

	<Mention.Root triggers={[{ char: '@', items: team }]}>
		<Composer.Root
			bind:context={composer}
			submitOn="enter"
			placeholder="Message Sofía, @ to mention"
			{upload}
			onSubmit={send}
		>
			<Composer.Content aria-label="Message" />
			<Composer.Mention />
			<Composer.Attachments />
			<Composer.Bar>
				<Composer.Toolbar>
					<Composer.Formats />
				</Composer.Toolbar>
				<Composer.Actions>
					<Composer.UploadTrigger />
					<Composer.Send />
				</Composer.Actions>
			</Composer.Bar>
		</Composer.Root>
		<Mention.Popup>
			<Mention.Empty />
			<Mention.List aria-label="Team">
				{#snippet children(person)}
					<Mention.Item item={person} description={person.role}>
						{#snippet icon()}<Avatar.Root name={person.label} size="sm" decorative />{/snippet}
						{person.label}
					</Mention.Item>
				{/snippet}
			</Mention.List>
		</Mention.Popup>
	</Mention.Root>
</div>

<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	/** What each choice suggests, by the characters that open its lists. */
	const KINDS: Record<string, string[]> = {
		people: ['@'],
		tags: ['#'],
		commands: ['/'],
		all: ['@', '#', '/']
	};

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'suggests',
			options: Object.keys(KINDS),
			default: 'all',
			labels: { all: 'All three' }
		},
		{ type: 'boolean', name: 'multiline', title: 'Multiline', default: true },
		{ type: 'choice', name: 'variant', options: fieldVariants, default: 'default' },
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{ type: 'boolean', name: 'async', title: 'From a server', default: false },
		{ type: 'boolean', name: 'tones', title: 'Color by type', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
	import { density } from '@registry/lib/density';
	import * as Mention from '@registry/ui/mention';
	import type { MentionSize, MentionTone, MentionVariant } from '@registry/ui/mention';
	import * as Avatar from '@registry/ui/avatar';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	type Suggestion = { id: string; label: string; description?: string; avatar?: boolean };

	const people: Suggestion[] = [
		{ id: 'lfernandez', label: 'Lucía Fernández', description: 'Design', avatar: true },
		{ id: 'mgimenez', label: 'Martín Giménez', description: 'Engineering', avatar: true },
		{ id: 'spereyra', label: 'Sofía Pereyra', description: 'Product', avatar: true },
		{ id: 'tacosta', label: 'Tomás Acosta', description: 'Engineering', avatar: true },
		{ id: 'vromero', label: 'Valentina Romero', description: 'Support', avatar: true }
	];
	const tags: Suggestion[] = [
		{ id: 'release', label: 'release' },
		{ id: 'billing', label: 'billing' },
		{ id: 'bug', label: 'bug' },
		{ id: 'onboarding', label: 'onboarding' }
	];
	const commands: Suggestion[] = [
		{ id: 'assign', label: 'assign', description: 'Give it to someone' },
		{ id: 'due', label: 'due', description: 'Set a due date' },
		{ id: 'done', label: 'done', description: 'Close the task' }
	];

	const TONES: Record<string, MentionTone> = { '@': 'primary', '#': 'green', '/': 'gray' };
	const SOURCES: Record<string, Suggestion[]> = { '@': people, '#': tags, '/': commands };

	// Stands in for a request to a server: it answers after a pause, unless a newer query aborts it.
	function delayed(list: Suggestion[]) {
		return (query: string, { signal }: { signal: AbortSignal }) =>
			new Promise<Suggestion[]>((resolve, reject) => {
				const timer = setTimeout(() => {
					const q = query.toLocaleLowerCase('es-AR');
					resolve(list.filter((item) => item.label.toLocaleLowerCase('es-AR').includes(q)));
				}, 600);
				signal.addEventListener('abort', () => {
					clearTimeout(timer);
					reject(signal.reason);
				});
			});
	}

	function triggersOf(values: Values) {
		return KINDS[values.suggests as string].map((char) => ({
			char,
			items: values.async ? delayed(SOURCES[char]) : SOURCES[char],
			tone: values.tones ? TONES[char] : undefined
		}));
	}

	// Each choice has a text with its own tokens only: a token of a character the field does not
	// know is plain text to it, markup and all.
	const VALUE: Record<string, string> = {
		people: '@[Lucía Fernández](lfernandez) can you look at the notes before Friday? ',
		tags: 'The #[release](release) notes are ready to read. ',
		commands: '/[assign](assign) the notes to the design team. ',
		all: '@[Lucía Fernández](lfernandez) can you look at the #[release](release) notes before Friday? '
	};

	const HINT: Record<string, string> = {
		people: 'Type @ to mention someone.',
		tags: 'Type # to add a tag.',
		commands: 'Type / to run a command.',
		all: 'Type @ for people, # for tags or / for commands.'
	};

	function code(values: Values) {
		const chars = KINDS[values.suggests as string];
		const names: Record<string, string> = { '@': 'people', '#': 'tags', '/': 'commands' };
		const triggers = chars
			.map((char) => {
				const items = values.async ? `search(${names[char]})` : names[char];
				const tone = values.tones && TONES[char] !== 'primary' ? `, tone: '${TONES[char]}'` : '';
				return `\n\t\t{ char: '${char}', items: ${items}${tone} }`;
			})
			.join(',');
		const field = values.multiline ? 'Textarea' : 'Input';
		const rest = props(values, controls, ['suggests', 'multiline', 'async', 'tones']);
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Mention from '$lib/components/ui/mention';

	// ${chars.map((char) => names[char]).join(', ')}: arrays of { id, label }${values.async ? ', searched on a server' : ''}

	let value = $state('');
</${'script'}>

<Mention.Root triggers={[${triggers}
	]}>
	<Mention.${field} aria-label="Comment"${rest} bind:value />
	<Mention.Popup>${values.async ? '\n\t\t<Mention.Loading />' : ''}
		<Mention.Empty />
		<Mention.List>
			{#snippet children(item)}
				<Mention.Item {item} description={item.description}>{item.label}</Mention.Item>
			{/snippet}
		</Mention.List>
	</Mention.Popup>
</Mention.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		<div class="flex w-96 max-w-full flex-col gap-2">
			{#key `${values.suggests}-${values.async}-${values.multiline}`}
				<Mention.Root triggers={triggersOf(values)} disabled={values.disabled as boolean}>
					{#if values.multiline}
						<Mention.Textarea
							aria-label="Comment"
							variant={values.variant as MentionVariant}
							size={values.size as MentionSize}
							disabled={values.disabled as boolean}
							aria-describedby="mention-hint"
							defaultValue={VALUE[values.suggests as string]}
						/>
					{:else}
						<Mention.Input
							aria-label="Comment"
							variant={values.variant as MentionVariant}
							size={values.size as MentionSize}
							disabled={values.disabled as boolean}
							aria-describedby="mention-hint"
							defaultValue={VALUE[values.suggests as string]}
						/>
					{/if}
					<Mention.Popup>
						<Mention.Loading />
						<Mention.Empty />
						<Mention.List>
							{#snippet children(item: Suggestion)}
								{#if item.avatar}
									<Mention.Item {item} description={item.description}>
										{#snippet icon()}<Avatar.Root
												name={item.label}
												size="sm"
												decorative
											/>{/snippet}
										{item.label}
									</Mention.Item>
								{:else}
									<Mention.Item {item} description={item.description}>{item.label}</Mention.Item>
								{/if}
							{/snippet}
						</Mention.List>
					</Mention.Popup>
				</Mention.Root>
			{/key}
			<p id="mention-hint" class={['text-ink-muted px-2.5', density.text.caption]}>
				{HINT[values.suggests as string]}
			</p>
		</div>
	{/snippet}
</Playground>

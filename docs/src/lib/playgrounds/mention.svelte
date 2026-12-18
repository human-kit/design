<script lang="ts" module>
	import type { Control } from '$lib/playground/types';
	import { fieldSizes, fieldVariants } from '$lib/field-docs';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const TRIGGERS = ['@', '@ #', '@ # /'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'triggers',
			options: TRIGGERS,
			default: '@ #',
			labels: { '@': 'People', '@ #': 'People and tags', '@ # /': 'People, tags and commands' }
		},
		{ type: 'boolean', name: 'multiline', title: 'Textarea', default: true },
		{ type: 'choice', name: 'variant', options: fieldVariants, default: 'default' },
		{ type: 'choice', name: 'size', options: fieldSizes, default: 'default' },
		{ type: 'boolean', name: 'async', title: 'Async suggestions', default: false },
		{ type: 'boolean', name: 'tones', title: 'A tone per trigger', default: false },
		{ type: 'boolean', name: 'disabled', default: false }
	];
</script>

<script lang="ts">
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
		return (values.triggers as string).split(' ').map((char) => ({
			char,
			items: values.async ? delayed(SOURCES[char]) : SOURCES[char],
			tone: values.tones ? TONES[char] : undefined
		}));
	}

	const VALUE =
		'@[Lucía Fernández](lfernandez) can you look at the #[release](release) notes before Friday? ';

	function code(values: Values) {
		const chars = (values.triggers as string).split(' ');
		const names: Record<string, string> = { '@': 'people', '#': 'tags', '/': 'commands' };
		const triggers = chars
			.map((char) => {
				const items = values.async ? `search(${names[char]})` : names[char];
				const tone = values.tones && TONES[char] !== 'primary' ? `, tone: '${TONES[char]}'` : '';
				return `\n\t\t{ char: '${char}', items: ${items}${tone} }`;
			})
			.join(',');
		const field = values.multiline ? 'Textarea' : 'Input';
		const rest = props(values, controls, ['triggers', 'multiline', 'async', 'tones']);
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
		<div class="flex w-96 max-w-full justify-center">
			{#key `${values.triggers}-${values.async}-${values.multiline}`}
				<Mention.Root triggers={triggersOf(values)} disabled={values.disabled as boolean}>
					{#if values.multiline}
						<Mention.Textarea
							aria-label="Comment"
							variant={values.variant as MentionVariant}
							size={values.size as MentionSize}
							disabled={values.disabled as boolean}
							defaultValue={VALUE}
						/>
					{:else}
						<Mention.Input
							aria-label="Comment"
							variant={values.variant as MentionVariant}
							size={values.size as MentionSize}
							disabled={values.disabled as boolean}
							defaultValue={VALUE}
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
		</div>
	{/snippet}
</Playground>

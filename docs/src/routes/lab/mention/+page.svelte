<!--
	A fixture for the end-to-end tests, not a page of the docs: a textarea and an input with
	mentions, one with tokens already in its text, so a test can type, pick, delete and measure the
	tokens' chips against the field's own text.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Mention from '@registry/ui/mention';
	import type { MentionSize, MentionVariant } from '@registry/ui/mention';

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

	// Enough people to scroll, one with a name and a role longer than a row.
	const crowd = [
		...Array.from({ length: 20 }, (_, i) => ({
			id: `p${i + 1}`,
			label: `${team[i % team.length].label} ${i + 1}`,
			role: team[i % team.length].role
		})),
		// A short name whose role is longer than the room left for it.
		{ id: 'cut', label: 'Mar Rey', role: 'Head of clinical operations, Córdoba and Rosario' },
		{
			id: 'long',
			label: 'María de los Ángeles Fernández Etcheverry de la Fuente',
			role: 'Head of clinical operations, Córdoba and Rosario'
		}
	];

	// A search that answers after a pause, and one that fails.
	const search = (query: string, { signal }: { signal: AbortSignal }) =>
		new Promise<typeof team>((resolve, reject) => {
			const timer = setTimeout(
				() => resolve(team.filter((person) => person.label.toLowerCase().includes(query))),
				600
			);
			signal.addEventListener('abort', () => {
				clearTimeout(timer);
				reject(signal.reason);
			});
		});
	const remote = [
		{ char: '@', items: search },
		{ char: '!', items: () => Promise.reject<typeof team>(new Error('offline')) }
	];

	const long =
		'@[Lucía Fernández](lfernandez) and @[Martín Giménez](mgimenez), the #[release](release) notes need one more pass before Friday. ' +
		'Please read them twice, as the wording around the price change still trips people up, and leave a comment for @[Sofía Pereyra](spereyra) at the end of the last paragraph.\n\n' +
		'Line after line of text, so the box has to scroll past its twelve rows. '.repeat(8) +
		'Last: @[Tomás Acosta](tacosta).';

	// Tokens a space apart, line after line: the chips on one line and on the next must not touch.
	const dense =
		'@[Lucía Fernández](lfernandez) @[Martín Giménez](mgimenez) #[release](release) @[Sofía Pereyra](spereyra) #[billing](billing) @[Tomás Acosta](tacosta) '.repeat(
			3
		);

	let empty = $state('');
	let filled = $state(long);
	let single = $state('');
	let packed = $state(dense);
	let found = $state('');
	let many = $state('');
	let variant = $state<MentionVariant>('default');
	let size = $state<MentionSize>('default');
	let hydrated = $state(false);
	onMount(() => {
		const look = new URLSearchParams(location.search).get('variant');
		if (look) variant = look as MentionVariant;
		const scale = new URLSearchParams(location.search).get('size');
		if (scale) size = scale as MentionSize;
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-col gap-6 p-8 pb-[100vh]" data-hydrated={hydrated || undefined}>
	<div class="w-full max-w-sm">
		<Mention.Root {triggers}>
			<Mention.Textarea aria-label="Empty comment" {variant} {size} bind:value={empty} />
			<Mention.Popup>
				<Mention.Empty />
				<Mention.List aria-label="Team">
					{#snippet children(item)}
						<Mention.Item {item} description={item.role}>{item.label}</Mention.Item>
					{/snippet}
				</Mention.List>
			</Mention.Popup>
		</Mention.Root>
		<output data-testid="empty-value">{empty}</output>
	</div>

	<div class="w-full max-w-sm">
		<Mention.Root {triggers}>
			<Mention.Textarea aria-label="Filled comment" {variant} {size} bind:value={filled} />
			<Mention.Popup>
				<Mention.List>
					{#snippet children(item)}
						<Mention.Item {item}>{item.label}</Mention.Item>
					{/snippet}
				</Mention.List>
			</Mention.Popup>
		</Mention.Root>
		<output data-testid="filled-value">{filled}</output>
	</div>

	<div class="w-full max-w-sm">
		<Mention.Root {triggers}>
			<Mention.Input aria-label="Single line" {variant} {size} bind:value={single} />
			<Mention.Popup>
				<Mention.Empty />
				<Mention.List>
					{#snippet children(item)}
						<Mention.Item {item}>{item.label}</Mention.Item>
					{/snippet}
				</Mention.List>
			</Mention.Popup>
		</Mention.Root>
		<output data-testid="single-value">{single}</output>
	</div>

	<div class="w-full max-w-sm">
		<Mention.Root {triggers}>
			<Mention.Textarea
				aria-label="Dense comment"
				{variant}
				{size}
				maxRows={20}
				bind:value={packed}
			/>
			<Mention.Popup>
				<Mention.List>
					{#snippet children(item)}
						<Mention.Item {item}>{item.label}</Mention.Item>
					{/snippet}
				</Mention.List>
			</Mention.Popup>
		</Mention.Root>
	</div>

	<div class="w-full max-w-sm">
		<Mention.Root triggers={[{ char: '@', items: crowd }]}>
			<Mention.Input aria-label="Long list" {variant} {size} bind:value={many} />
			<Mention.Popup>
				<Mention.Empty>
					{#snippet children(query)}Nobody called “{query}”{/snippet}
				</Mention.Empty>
				<Mention.List>
					{#snippet children(item)}
						<Mention.Item {item} description={item.role}>{item.label}</Mention.Item>
					{/snippet}
				</Mention.List>
			</Mention.Popup>
		</Mention.Root>
	</div>

	<div class="w-full max-w-sm">
		<Mention.Root triggers={remote} debounce={0}>
			<Mention.Input aria-label="Remote search" {variant} {size} bind:value={found} />
			<Mention.Popup>
				<Mention.Loading />
				<Mention.Empty />
				<Mention.List>
					{#snippet children(item)}
						<Mention.Item {item}>{item.label}</Mention.Item>
					{/snippet}
				</Mention.List>
			</Mention.Popup>
		</Mention.Root>
	</div>

	<!-- Every size as the server sends it: the look above is read from the address in the browser. -->
	{#each ['sm', 'default', 'lg'] as const as served (served)}
		{#each ['default', 'underline'] as const as look (look)}
			<div class="flex w-full max-w-sm flex-col gap-2">
				<Mention.Root {triggers}>
					<Mention.Input
						aria-label="Served line {served} {look}"
						size={served}
						variant={look}
						value="Ask @[Lucía Fernández](lfernandez) about #[release](release)"
					/>
				</Mention.Root>
				<Mention.Root {triggers}>
					<Mention.Textarea
						aria-label="Served comment {served} {look}"
						size={served}
						variant={look}
						value="Ask @[Lucía Fernández](lfernandez) about #[release](release)"
					/>
				</Mention.Root>
			</div>
		{/each}
	{/each}
</main>

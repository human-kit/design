<!--
	A fixture for the end-to-end tests, not a page of the docs: a textarea and an input with
	mentions, one with tokens already in its text, so a test can type, pick, delete and measure the
	tokens' chips against the field's own text.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import * as Mention from '@registry/ui/mention';
	import type { MentionVariant } from '@registry/ui/mention';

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

	const long =
		'@[Lucía Fernández](lfernandez) and @[Martín Giménez](mgimenez), the #[release](release) notes need one more pass before Friday. ' +
		'Please read them twice, as the wording around the price change still trips people up, and leave a comment for @[Sofía Pereyra](spereyra) at the end of the last paragraph.\n\n' +
		'Line after line of text, so the box has to scroll past its twelve rows. '.repeat(8) +
		'Last: @[Tomás Acosta](tacosta).';

	let empty = $state('');
	let filled = $state(long);
	let single = $state('');
	let variant = $state<MentionVariant>('default');
	let hydrated = $state(false);
	onMount(() => {
		const look = new URLSearchParams(location.search).get('variant');
		if (look) variant = look as MentionVariant;
		hydrated = true;
	});
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
</svelte:head>

<main id="main" class="flex flex-col gap-6 p-8 pb-[100vh]" data-hydrated={hydrated || undefined}>
	<div class="w-full max-w-sm">
		<Mention.Root {triggers}>
			<Mention.Textarea aria-label="Empty comment" {variant} bind:value={empty} />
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
			<Mention.Textarea aria-label="Filled comment" {variant} bind:value={filled} />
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
			<Mention.Input aria-label="Single line" {variant} bind:value={single} />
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
</main>

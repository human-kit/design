<script lang="ts">
	import * as Mention from '@registry/ui/mention';

	const people = [
		{ id: 'user:lfernandez', label: 'Lucía Fernández' },
		{ id: 'user:mgimenez', label: 'Martín Giménez' },
		{ id: 'user:spereyra', label: 'Sofía Pereyra' }
	];
	const tags = [
		{ id: 'tag:release', label: 'release' },
		{ id: 'tag:billing', label: 'billing' }
	];

	// The value is what you store: plain text with each token written as `@[label](id)`.
	let value = $state(
		'@[Lucía Fernández](user:lfernandez) can you check #[release](tag:release) before Friday?'
	);

	// `parseMentions` reads it back into text and tokens, to render it or to notify people.
	const segments = $derived(Mention.parseMentions(value, { triggers: ['@', '#'] }));
	const mentioned = $derived(
		segments.filter((segment) => typeof segment !== 'string' && segment.trigger === '@')
	);
</script>

<div class="flex w-full max-w-md flex-col gap-3">
	<Mention.Root
		triggers={[
			{ char: '@', items: people },
			{ char: '#', items: tags, tone: 'green' }
		]}
	>
		<Mention.Textarea aria-label="Message" bind:value minRows={2} />
		<Mention.Popup>
			<Mention.Empty />
			<Mention.List>
				{#snippet children(item)}
					<Mention.Item {item}>{item.label}</Mention.Item>
				{/snippet}
			</Mention.List>
		</Mention.Popup>
	</Mention.Root>
	<dl class="text-small grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
		<dt class="text-ink-subtle">Stored</dt>
		<dd class="text-ink font-mono break-all" data-testid="markup">{value}</dd>
		<dt class="text-ink-subtle">Notify</dt>
		<dd class="text-ink">
			{mentioned.map((token) => (typeof token === 'string' ? '' : token.id)).join(', ') || '—'}
		</dd>
		<dt class="text-ink-subtle">Back</dt>
		<dd class="text-ink font-mono break-all" data-testid="round-trip">
			{Mention.serializeMentions(segments) === value
				? 'serialize(parse(value)) === value'
				: 'differs'}
		</dd>
	</dl>
</div>

<script lang="ts">
	import * as Mention from '@registry/ui/mention';

	const tags = [
		{ id: 'onboarding', label: 'onboarding' },
		{ id: 'billing', label: 'billing' },
		{ id: 'bug', label: 'bug' },
		{ id: 'design-review', label: 'design-review' },
		{ id: 'release', label: 'release' },
		{ id: 'urgent', label: 'urgent' }
	];
</script>

<Mention.Root triggers={[{ char: '#', items: tags, tone: 'green' }]}>
	<Mention.Input
		boxClass="w-72"
		aria-label="Title"
		placeholder="Title, # to add a tag"
		defaultValue="Checkout fails with a saved card #[bug](tag:bug) "
	/>
	<Mention.Popup>
		<Mention.Empty>
			{#snippet children(query)}No tag called “{query}”{/snippet}
		</Mention.Empty>
		<Mention.List aria-label="Tags">
			{#snippet children(tag)}
				<Mention.Item item={tag}>#{tag.label}</Mention.Item>
			{/snippet}
		</Mention.List>
	</Mention.Popup>
</Mention.Root>

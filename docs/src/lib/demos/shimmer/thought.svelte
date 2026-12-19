<script lang="ts">
	import * as Shimmer from '@registry/ui/shimmer';

	// A run that ended before the page loaded: its start and end come with the message.
	const endedAt = Date.UTC(2026, 11, 18, 13, 30, 12);
	const startedAt = endedAt - 12_000;
</script>

<Shimmer.Root active={false}>
	<Shimmer.Text>Thought for</Shimmer.Text>
	<Shimmer.Elapsed {startedAt} {endedAt} />
</Shimmer.Root>

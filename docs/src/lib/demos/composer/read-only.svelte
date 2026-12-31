<script lang="ts">
	import { fromMarkdown } from '@human-kit/ui/composer/markdown';
	import * as Composer from '@registry/ui/composer';
	import * as Mention from '@registry/ui/mention';

	// A posted comment, stored as Markdown: drawn on the server, with no editor loaded for it.
	const comment = fromMarkdown(
		`@[Martín Giménez](mgimenez), the **March** report is in. Two things before we send it:

1. The totals of *Salta* moved, see \`ventas_q1.csv\`
2. Ask #[billing](billing) about the [new rates](https://human-kit.com)

> The numbers of the last week are still an estimate.`
	);
</script>

<div class="w-full max-w-md px-2">
	<Mention.Root triggers={[{ char: '@' }, { char: '#', tone: 'green' }]}>
		<Composer.Prose value={comment} />
	</Mention.Root>
</div>

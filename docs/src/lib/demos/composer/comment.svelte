<script lang="ts">
	import * as Button from '@registry/ui/button';
	import * as Composer from '@registry/ui/composer';
	import type { ComposerContext } from '@registry/ui/composer';

	let composer = $state<ComposerContext>();
	let posted = $state(0);

	function post() {
		if (!composer || Composer.getSendBlock(composer)) return;
		posted += 1;
		composer.clear();
	}
</script>

<div class="flex w-full max-w-md flex-col items-end gap-2">
	<Composer.Root
		bind:context={composer}
		submitOn="mod+enter"
		placeholder="Leave a comment"
		onSubmit={post}
	>
		<Composer.Toolbar>
			<Composer.Formats history />
		</Composer.Toolbar>
		<Composer.Content aria-label="Comment" minRows={3} />
	</Composer.Root>
	<div class="flex items-center gap-3">
		{#if posted > 0}<span class="text-small text-ink-muted" role="status">Posted</span>{/if}
		<Button.Root disabled={!composer || Composer.getSendBlock(composer) !== null} onclick={post}
			>Comment</Button.Root
		>
	</div>
</div>

<script lang="ts">
	import { fromMarkdown, toMarkdown } from '@human-kit/ui/composer/markdown';
	import * as Button from '@registry/ui/button';
	import * as Composer from '@registry/ui/composer';
	import * as Textarea from '@registry/ui/textarea';
	import type { ComposerContext, ComposerValue } from '@registry/ui/composer';

	const START =
		'The **turnos** for *Monday*:\n\n- Mendoza, at 9\n- Rosario, at 11\n\n> Confirm by `noon`.';

	let composer = $state<ComposerContext>();
	// Raw: the editor hands over a new document on each change and compares it by identity.
	let value = $state.raw<ComposerValue>(fromMarkdown(START));
	let source = $state('1. Call [the lab](https://human-kit.com)\n2. ~~Send~~ Print the forms');

	// What you store: the value as Markdown. Mentions write their markup, `@[Ana](ana)`.
	const markdown = $derived(toMarkdown(value));
</script>

<div class="grid w-full max-w-2xl gap-4 sm:grid-cols-2">
	<div class="flex min-w-0 flex-col gap-2">
		<Composer.Root bind:context={composer} bind:value>
			<Composer.Toolbar>
				<Composer.Formats />
			</Composer.Toolbar>
			<Composer.Content aria-label="Rich text" minRows={4} />
		</Composer.Root>
		<pre
			class="bg-ink/4 text-small text-ink-muted min-w-0 overflow-x-auto rounded-lg px-2.5 py-2 font-mono"
			aria-label="Markdown out">{markdown}</pre>
	</div>
	<div class="flex min-w-0 flex-col gap-2">
		<Textarea.Root aria-label="Markdown in" class="font-mono" bind:value={source} />
		<Button.Root variant="outline" onclick={() => composer?.setValue(fromMarkdown(source))}>
			Load into the editor
		</Button.Root>
	</div>
</div>

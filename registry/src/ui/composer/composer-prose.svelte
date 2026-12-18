<script lang="ts">
	import type { ComposerValue } from '@human-kit/ui/composer';
	import { toHTML } from '@human-kit/ui/composer/html';
	import type { HTMLAttributes } from 'svelte/elements';
	import type { MentionTone } from '@registry/ui/mention';
	import { getMentionStyle } from '@registry/ui/mention/mention-context';
	import { createKitSchema } from './composer-schema';
	import { composerVariants, type ComposerSize } from './composer-variants';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'class'> & {
		class?: string;
		/** The value, as the composer gives it (ProseMirror JSON). */
		value: ComposerValue;
		/** The type of a composer of this size, so a sent message reads as it was typed. */
		size?: ComposerSize;
		/** The tone of each trigger's chips. Inside a `Mention.Root`, its triggers' tones. */
		tones?: Record<string, MentionTone>;
		/** Nodes and marks the value may not hold, as the composer's `exclude`. */
		exclude?: string[];
	};

	let { value, size = 'default', tones, exclude, class: className, ...restProps }: Props = $props();

	const mentionStyle = getMentionStyle();
	const schema = $derived(
		createKitSchema({
			exclude,
			toneOf: (trigger) => tones?.[trigger] ?? mentionStyle.toneOf(trigger)
		})
	);
	// Written by the schema, as the editor writes it, with unsafe links and images left out.
	const html = $derived(toHTML(value, { schema }));
	const styles = $derived(composerVariants({ size }));
</script>

<!--
	A value drawn read-only, with no editor: a message in a thread, a comment once posted. The same
	type and chips as the composer, on the server too. The code blocks and images reach 2px past
	the text on each side, as they do in the box: give it the room of the composer's inset.
-->
<div
	class={styles.prose({ class: className })}
	style="white-space: pre-wrap"
	data-composer-prose=""
	{...restProps}
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- written and sanitised by the schema -->
	{@html html}
</div>

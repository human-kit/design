<script lang="ts">
	import { Mention as MentionPrimitive, type MentionTrigger } from '@human-kit/ui/mention';
	import type { ComponentProps } from 'svelte';
	import { setMentionStyle } from './mention-context';
	import type { MentionTone } from './mention-variants';

	type Props = Omit<ComponentProps<typeof MentionPrimitive.Root>, 'triggers'> & {
		/**
		 * The characters that open the suggestions, each with its items. `tone` colours the
		 * tokens of that trigger: people, tags and commands can each have their own.
		 */
		triggers?: (MentionTrigger & { tone?: MentionTone })[];
	};

	let { triggers = [{ char: '@' }], open = $bindable(false), ...restProps }: Props = $props();

	setMentionStyle({
		toneOf: (char) => triggers.find((trigger) => trigger.char === char)?.tone ?? 'primary'
	});
</script>

<MentionPrimitive.Root {triggers} bind:open {...restProps} />

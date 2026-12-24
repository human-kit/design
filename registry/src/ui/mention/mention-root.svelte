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

	let {
		triggers = [{ char: '@' }],
		open = $bindable(false),
		onSelect,
		...restProps
	}: Props = $props();

	// The fields that follow a pick. Nothing is drawn from them, thus no reactive set.
	// eslint-disable-next-line svelte/prefer-svelte-reactivity
	const listeners = new Set<() => void>();

	setMentionStyle({
		toneOf: (char) => triggers.find((trigger) => trigger.char === char)?.tone ?? 'primary',
		onPick(listener) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		}
	});
</script>

<MentionPrimitive.Root
	{triggers}
	bind:open
	onSelect={(details) => {
		for (const listener of listeners) listener();
		onSelect?.(details);
	}}
	{...restProps}
/>

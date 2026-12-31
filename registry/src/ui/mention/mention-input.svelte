<script lang="ts">
	import { Mention as MentionPrimitive, useMentionContext } from '@human-kit/ui/mention';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { revealCaret } from './mention-caret';
	import { getMentionStyle } from './mention-context';
	import Highlight from './mention-highlight.svelte';
	import { useSelectedToken } from './mention-selection.svelte';
	import { mentionVariants, type MentionSize, type MentionVariant } from './mention-variants';

	type Props = Omit<ComponentProps<typeof MentionPrimitive.Input>, 'size'> & {
		variant?: MentionVariant;
		size?: MentionSize;
		/** Marks the value as refused: a red ring and `aria-invalid`. */
		invalid?: boolean;
		/** Classes for the box, which draws the field's look around the native input. */
		boxClass?: string;
	};

	let {
		variant = 'default',
		size = 'default',
		// The first Backspace next to a token selects it whole, the next deletes it: a name is
		// never left half erased.
		atomicDelete = true,
		class: className,
		boxClass,
		value = $bindable(),
		element = $bindable(null),
		invalid = false,
		disabled,
		readonly,
		...restProps
	}: Props = $props();

	const styles = $derived(mentionVariants({ variant, size, multiline: false }));
	const selected = useSelectedToken(() => element);
	const ctx = useMentionContext('Mention.Input');
	const style = getMentionStyle();

	$effect(() =>
		style.onPick(() => {
			if (element) revealCaret(element, () => ctx.controller.adapter?.getCaretRect(0) ?? null);
		})
	);
</script>

<div
	class={styles.root({ class: boxClass })}
	data-disabled={disabled || undefined}
	data-readonly={readonly || undefined}
	data-token-selected={selected.start !== null || undefined}
>
	<MentionPrimitive.Input
		bind:value
		bind:element
		{atomicDelete}
		{disabled}
		{readonly}
		aria-invalid={invalid || undefined}
		class={cn(styles.control(), selected.start !== null && 'selection:bg-transparent', className)}
		{...restProps}
	/>
	<!-- After the control: the server renders in order, and the layer reads its text from the control. -->
	<Highlight class={cn(styles.control(), className, styles.layer())} selected={selected.start} />
</div>

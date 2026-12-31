<script lang="ts">
	import { Mention as MentionPrimitive, useMentionContext } from '@human-kit/ui/mention';
	import { untrack, type ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { revealCaret } from './mention-caret';
	import { getMentionStyle } from './mention-context';
	import Highlight from './mention-highlight.svelte';
	import { useSelectedToken } from './mention-selection.svelte';
	import { mentionVariants, type MentionSize, type MentionVariant } from './mention-variants';

	type Props = ComponentProps<typeof MentionPrimitive.Textarea> & {
		variant?: MentionVariant;
		size?: MentionSize;
		/** Marks the value as refused: a red ring and `aria-invalid`. */
		invalid?: boolean;
		/** Classes for the box, which draws the field's look around the native textarea. */
		boxClass?: string;
		/** Grows with the text, as the kit's textarea does. */
		autoResize?: boolean;
		minRows?: number;
		maxRows?: number;
	};

	let {
		variant = 'default',
		size = 'default',
		// The first Backspace next to a token selects it whole, the next deletes it: a name is
		// never left half erased.
		atomicDelete = true,
		// It grows with its text from three lines, two when small, and scrolls past twelve, as the textarea.
		autoResize = true,
		minRows: minRowsProp,
		maxRows = 12,
		class: className,
		boxClass,
		value = $bindable(),
		element = $bindable(null),
		invalid = false,
		disabled,
		readonly,
		...restProps
	}: Props = $props();

	const minRows = $derived(minRowsProp ?? (size === 'sm' ? 2 : 3));

	const styles = $derived(mentionVariants({ variant, size, multiline: true }));
	const selected = useSelectedToken(() => element);
	const ctx = useMentionContext('Mention.Textarea');
	const style = getMentionStyle();

	$effect(() =>
		style.onPick(() => {
			if (element) revealCaret(element, () => ctx.controller.adapter?.getCaretRect(0) ?? null);
		})
	);

	// The box is fitted to its text on each change, and at once when the size changes the line.
	// Until the client runs it stands at `minRows` lines, the height the fitting starts from.
	$effect(() => {
		void size;
		void ctx.textField?.text;
		const area = element;
		if (!autoResize || !area) return;
		untrack(() => fit(area, minRows, maxRows));
	});

	function fit(area: HTMLTextAreaElement, min: number, max: number) {
		const style = getComputedStyle(area);
		const px = (value: string) => parseFloat(value) || 0;
		const border = px(style.borderTopWidth) + px(style.borderBottomWidth);
		const edges = px(style.paddingTop) + px(style.paddingBottom) + border;
		const line = px(style.lineHeight) || px(style.fontSize) * 1.2;
		const scroll = area.scrollTop;
		area.style.height = 'auto';
		const wanted = Math.max(area.scrollHeight + border, min * line + edges);
		area.style.height = `${Math.min(wanted, Math.max(min, max) * line + edges)}px`;
		area.scrollTop = scroll;
	}
</script>

<div
	class={styles.root({ class: boxClass })}
	data-disabled={disabled || undefined}
	data-readonly={readonly || undefined}
	data-token-selected={selected.start !== null || undefined}
>
	<MentionPrimitive.Textarea
		bind:value
		bind:element
		{atomicDelete}
		{disabled}
		{readonly}
		aria-invalid={invalid || undefined}
		rows={restProps.rows ?? minRows}
		class={cn(styles.control(), selected.start !== null && 'selection:bg-transparent', className)}
		{...restProps}
	/>
	<!-- After the control: the server renders in order, and the layer reads its text from the control. -->
	<Highlight class={cn(styles.control(), className, styles.layer())} selected={selected.start} />
</div>

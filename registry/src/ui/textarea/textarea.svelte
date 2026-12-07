<script lang="ts" module>
	import { cn, tv, type VariantProps } from '@registry/lib/utils';
	import { field, fieldSize } from '@registry/lib/field-recipe';

	/** The box of an input, grown to hold paragraphs: the same ring, focus and states. */
	export const textareaVariants = tv({
		base: [
			// No handle: the box grows with what is typed, so a handle would only fight it.
			'block w-full min-w-0 resize-none text-ink outline-hidden placeholder:text-ink-subtle',
			field.box.self
		],
		variants: {
			variant: field.looks.self,
			// A field's steps, but no height: the box grows with its lines.
			size: {
				sm: [fieldSize.face.sm, fieldSize.inline.sm, fieldSize.block.sm],
				default: [fieldSize.face.default, fieldSize.inline.default, fieldSize.block.default],
				lg: [fieldSize.face.lg, fieldSize.inline.lg, fieldSize.block.lg]
			}
		},
		compoundVariants: [{ variant: 'underline', class: 'px-0' }],
		defaultVariants: { variant: 'default', size: 'default' }
	});

	export type TextareaVariant = NonNullable<VariantProps<typeof textareaVariants>['variant']>;
	export type TextareaSize = NonNullable<VariantProps<typeof textareaVariants>['size']>;
</script>

<script lang="ts">
	import { TextArea as TextareaPrimitive } from '@human-kit/ui/textarea';
	import { untrack, type ComponentProps } from 'svelte';

	type Props = ComponentProps<typeof TextareaPrimitive> & {
		variant?: TextareaVariant;
		size?: TextareaSize;
	};

	let {
		variant = 'default',
		size = 'default',
		// It grows with its text from three lines, and scrolls past twelve: a note never hides
		// its end, and a long one does not push the form off the screen.
		autoResize = true,
		minRows = 3,
		maxRows = 12,
		class: className,
		value = $bindable(),
		element = $bindable(null),
		...restProps
	}: Props = $props();

	// The box is fitted to its text on the client. Until then (the server's paint) it stands at
	// `minRows` lines, the height the fitting starts from, so nothing moves when it runs.

	// The primitive fits its height to the text when the text changes, not when the type does: a
	// size changes the line, so the box is fitted again here, at once, in the same frame as the
	// new type, or it would keep the old size's height.
	$effect(() => {
		void size;
		const area = element;
		if (!autoResize || !area) return;
		untrack(() => fit(area, minRows, maxRows));
	});

	function fit(area: HTMLTextAreaElement, min?: number, max?: number) {
		const style = getComputedStyle(area);
		const px = (value: string) => parseFloat(value) || 0;
		const border = px(style.borderTopWidth) + px(style.borderBottomWidth);
		const edges = px(style.paddingTop) + px(style.paddingBottom) + border;
		const line = px(style.lineHeight) || px(style.fontSize) * 1.2;
		const rows = (count?: number) => (count === undefined ? undefined : count * line + edges);
		area.style.height = 'auto';
		const wanted = Math.max(area.scrollHeight + border, rows(min) ?? 0);
		const ceiling = rows(max !== undefined && min !== undefined ? Math.max(min, max) : max);
		area.style.height = `${ceiling === undefined ? wanted : Math.min(wanted, ceiling)}px`;
	}
</script>

<TextareaPrimitive
	bind:value
	bind:element
	{autoResize}
	{minRows}
	{maxRows}
	rows={restProps.rows ?? minRows}
	class={textareaVariants({ variant, size, class: cn(className) })}
	{...restProps}
/>

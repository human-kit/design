<script lang="ts" module>
	import { tv, type VariantProps } from '@registry/lib/utils';
	import { field, fieldSize } from '@registry/lib/field-recipe';

	/**
	 * The input's box with a button at its end that opens the list and, once there is something
	 * to clear, a cross before it. The text filters the list; the list opens under the box at its
	 * width. Neither button takes a tab stop: the arrow keys open the list and Escape clears it.
	 */
	export const comboboxVariants = tv({
		slots: {
			root: [
				'flex w-full min-w-0 items-center pe-0.5',
				field.box.within,
				// The root takes no attribute of its own, thus the error is read off the input.
				'has-aria-invalid:shadow-invalid has-aria-invalid:focus-within:shadow-invalid-focus'
			],
			input: [
				'h-full min-w-0 flex-1 truncate bg-transparent pe-1 text-ink outline-hidden placeholder:text-ink-subtle',
				'disabled:cursor-not-allowed read-only:cursor-default'
			],
			button: [
				'grid shrink-0 cursor-pointer place-items-center text-ink-subtle outline-hidden',
				'transition-ink data-hovered:bg-hover data-hovered:text-ink data-pressed:text-ink',
				'[&_svg]:pointer-events-none'
			],
			// Gone while there is nothing to clear; its room stays, so the text does not move.
			clear: 'data-disabled:invisible',
			chevron: 'transition-transform duration-150 motion-reduce:transition-none',
			// The panel grows from the edge that faces the box. `animation-duration`, never
			// `duration-*`: that utility also sets the transition's, and the panel then slid each time
			// its position was corrected.
			popover: [
				'z-50 w-(--trigger-width) min-w-32 overflow-hidden rounded-xl bg-overlay text-body text-ink shadow-lg outline-hidden',
				'data-entering:animate-in data-entering:fade-in-0 data-entering:zoom-in-98 data-entering:animation-duration-[100ms]',
				'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:zoom-out-98 data-exiting:animation-duration-[100ms]',
				'data-[placement=bottom]:origin-top data-[placement=top]:origin-bottom'
			],
			list: [
				'flex max-h-60 flex-col gap-0.5 overflow-y-auto p-1 outline-hidden',
				// What shows when the text matches nothing: a quiet line where the rows would be.
				'[&_[data-empty-placeholder]]:flex [&_[data-empty-placeholder]]:h-6 [&_[data-empty-placeholder]]:items-center',
				'[&_[data-empty-placeholder]]:px-1.5 [&_[data-empty-placeholder]]:text-ink-subtle'
			]
		},
		variants: {
			variant: {
				default: { root: field.looks.within.default },
				filled: { root: field.looks.within.filled },
				ghost: { root: field.looks.within.ghost },
				underline: {
					root: [
						field.looks.within.underline,
						'has-aria-invalid:border-danger-solid has-aria-invalid:shadow-none has-aria-invalid:focus-within:shadow-invalid-focus-line'
					]
				}
			},
			size: {
				sm: { root: [fieldSize.box.sm, fieldSize.start.sm], button: fieldSize.addon.sm },
				default: {
					root: [fieldSize.box.default, fieldSize.start.default],
					button: fieldSize.addon.default
				},
				lg: { root: [fieldSize.box.lg, fieldSize.start.lg], button: fieldSize.addon.lg }
			}
		},
		// The text of a line starts where the line does.
		compoundVariants: [{ variant: 'underline', class: { root: 'ps-0' } }],
		defaultVariants: { variant: 'default', size: 'default' }
	});

	export type ComboboxVariant = NonNullable<VariantProps<typeof comboboxVariants>['variant']>;
	export type ComboboxSize = NonNullable<VariantProps<typeof comboboxVariants>['size']>;
</script>

<script lang="ts">
	import { useLabels } from '@registry/lib/labels';
	import { ComboBox as ComboboxPrimitive } from '@human-kit/ui/combobox';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import X from '@lucide/svelte/icons/x';
	import type { ComponentProps, Snippet } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import ComboboxList from './combobox-list.svelte';

	type Props = Omit<ComponentProps<typeof ComboboxPrimitive.Root>, 'children'> & {
		/**
		 * The rows: `Combobox.Item`s, or, with `items`, a snippet that draws the row of one item.
		 */
		// eslint-disable-next-line @typescript-eslint/no-explicit-any
		children?: Snippet | Snippet<[any]>;
		/**
		 * Draws only the rows near the viewport, for a list of thousands. It needs `items` on the
		 * root, which the combobox filters itself, and rows of one height.
		 */
		virtualizer?: { rowHeight?: number; overscan?: number };
		variant?: ComboboxVariant;
		size?: ComboboxSize;
		placeholder?: string;
		/** Marks the field as refusing its value, for a `Field` with an error. */
		invalid?: boolean;
		'aria-describedby'?: string;
		/** What the list says when the text matches nothing. */
		emptyText?: string;
		/** The names of the two buttons and of the list, read aloud. */
		toggleLabel?: string;
		clearLabel?: string;
		listLabel?: string;
	};

	let {
		value = $bindable(),
		inputValue = $bindable(),
		open = $bindable(),
		variant = 'default',
		size = 'default',
		placeholder,
		invalid = false,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		emptyText,
		toggleLabel,
		clearLabel,
		listLabel,
		items,
		virtualizer,
		class: className,
		children,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const hasSelection = $derived(Array.isArray(value) ? value.length > 0 : value != null);

	const styles = $derived(comboboxVariants({ variant, size }));
</script>

<!--
	Name it with `aria-label`, or with a `Field`: the field's label names it through
	`aria-labelledby`. The rows are `Combobox.Item`, each with an `id` and the text it shows.
-->
<ComboboxPrimitive.Root
	bind:value
	bind:inputValue
	bind:open
	{items}
	aria-label={ariaLabel}
	aria-labelledby={labelledBy}
	class={styles.root({ class: className })}
	{...restProps}
>
	<ComboboxPrimitive.Input
		{placeholder}
		aria-label={ariaLabel}
		aria-labelledby={labelledBy}
		aria-describedby={describedBy}
		aria-invalid={invalid || undefined}
		class={styles.input()}
	/>
	<ComboboxPrimitive.Clear
		aria-label={clearLabel ?? (hasSelection ? labels.clearSelection : labels.clearInput)}
		class={styles.button({ class: styles.clear() })}
	>
		<X aria-hidden="true" />
	</ComboboxPrimitive.Clear>
	<ComboboxPrimitive.Trigger aria-label={toggleLabel ?? labels.showOptions} class={styles.button()}>
		<ChevronDown aria-hidden="true" class={cn(styles.chevron(), open && 'rotate-180')} />
	</ComboboxPrimitive.Trigger>
	<ComboboxPrimitive.Status />
	<ComboboxPrimitive.Popover offset={4} class={styles.popover()}>
		<ComboboxList
			aria-label={listLabel ?? labels.options}
			emptyPlaceholder={emptyText ?? labels.noResults}
			class={styles.list()}
			{virtualizer}
			{children}
		/>
	</ComboboxPrimitive.Popover>
</ComboboxPrimitive.Root>

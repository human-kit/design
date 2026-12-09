<script lang="ts">
	import { comboboxVariants, type ComboboxVariant, type ComboboxSize } from './combobox-variants';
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

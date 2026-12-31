<script lang="ts">
	import {
		tagsInputVariants,
		type TagsInputVariant,
		type TagsInputSize
	} from './tags-input-variants';
	import { TagsInput as TagsInputPrimitive } from '@human-kit/ui/tags-input';
	import { useLabels } from '@registry/lib/labels';
	import { chipMotion } from '@registry/lib/chip-motion';
	import X from '@lucide/svelte/icons/x';
	import type { ComponentProps, Snippet } from 'svelte';

	type Props = Omit<ComponentProps<typeof TagsInputPrimitive.Root>, 'children'> & {
		variant?: TagsInputVariant;
		size?: TagsInputSize;
		placeholder?: string;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
		/** The content of a chip. Default: its text. */
		tag?: Snippet<[{ value: string; index: number }]>;
		/** Puts a button at the end of the box that removes every tag. */
		clearable?: boolean;
		/** Names the clear button. Default: the `clearTags` label. */
		clearLabel?: string;
		/** Hides the line that says why a text did not become a tag. It is still announced. */
		hideRejection?: boolean;
	};

	let {
		value = $bindable(),
		variant = 'default',
		size = 'default',
		placeholder,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		tag,
		clearable = false,
		clearLabel,
		hideRejection = false,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const styles = $derived(tagsInputVariants({ variant, size }));
</script>

<!--
	Name it with `aria-label="Specialities"`, or with a `Field`: the field's label names it through
	`aria-labelledby`. Its `id` goes on the root, the input's is that id plus `-input`.
-->
<TagsInputPrimitive.Root bind:value class={styles.root({ class: className })} {...restProps}>
	{#snippet children({ rejection })}
		<TagsInputPrimitive.Control class={styles.control()}>
			<div class={styles.content()} {@attach chipMotion}>
				<TagsInputPrimitive.Tags class={styles.list()}>
					{#snippet children({ item, index })}
						<TagsInputPrimitive.Tag data-chip="" class={styles.tag()} editClass={styles.edit()}>
							<span class={styles.tagText()} data-chip-text="">
								{#if tag}{@render tag({ value: item.value, index })}{:else}{item.label}{/if}
							</span>
							<TagsInputPrimitive.TagRemove
								aria-label={labels.removeTag(item.label)}
								class={styles.remove()}><X /></TagsInputPrimitive.TagRemove
							>
						</TagsInputPrimitive.Tag>
					{/snippet}
				</TagsInputPrimitive.Tags>
				<!-- A blank one all the same: `:placeholder-shown` is how the empty field is known. -->
				<TagsInputPrimitive.Input
					data-chip-input=""
					placeholder={placeholder || ' '}
					aria-label={ariaLabel}
					aria-labelledby={labelledBy}
					aria-describedby={describedBy}
					class={styles.input()}
				/>
			</div>
			{#if clearable}
				<TagsInputPrimitive.Clear aria-label={clearLabel ?? labels.clearTags} class={styles.clear()}
					><X /></TagsInputPrimitive.Clear
				>
			{/if}
		</TagsInputPrimitive.Control>
		{#if rejection && !hideRejection}
			<p class={styles.message()}>{rejection.message}</p>
		{/if}
	{/snippet}
</TagsInputPrimitive.Root>

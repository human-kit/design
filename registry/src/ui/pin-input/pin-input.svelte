<script lang="ts" module>
	import { tv, type VariantProps } from '@registry/lib/utils';
	import { field, fieldSize } from '@registry/lib/field';

	/**
	 * One box per character, each the input's own box, the character centred in it at a size read
	 * at a glance. The cell the next character goes to takes the focus ring.
	 */
	export const pinInputVariants = tv({
		slots: {
			root: 'flex w-fit items-center gap-1.5',
			cell: [
				'rounded-lg text-center text-ink tabular-nums caret-transparent outline-hidden placeholder:text-ink-subtle',
				field.box.within,
				'data-invalid:shadow-invalid data-invalid:focus-within:shadow-invalid-focus data-readonly:cursor-default'
			],
			// A short dash between two runs of cells, as a code is read aloud: "482 – 913".
			separator: 'h-px w-2 shrink-0 bg-ink-subtle'
		},
		variants: {
			variant: {
				default: { cell: field.looks.within.default },
				filled: { cell: field.looks.within.filled },
				ghost: { cell: field.looks.within.ghost },
				underline: {
					cell: [
						field.looks.within.underline,
						'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:focus-within:shadow-invalid-focus-line'
					]
				}
			},
			size: {
				sm: { cell: 'h-7 w-6.5 text-body font-medium' },
				default: { cell: 'h-9 w-8 text-heading font-medium' },
				lg: { root: 'gap-2', cell: 'h-11 w-10 text-title font-medium' }
			}
		},
		defaultVariants: { variant: 'default', size: 'default' }
	});

	export type PinInputVariant = NonNullable<VariantProps<typeof pinInputVariants>['variant']>;
	export type PinInputSize = NonNullable<VariantProps<typeof pinInputVariants>['size']>;
</script>

<script lang="ts">
	import { PinInput as PinInputPrimitive } from '@human-kit/ui/pin-input';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof PinInputPrimitive.Root>, 'children'> & {
		variant?: PinInputVariant;
		size?: PinInputSize;
		/** A dash after this many cells, to read the code in two runs: 3 for "482 – 913". */
		split?: number;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
	};

	let {
		value = $bindable(),
		element = $bindable(null),
		length = 6,
		variant = 'default',
		size = 'default',
		split,
		class: className,
		...restProps
	}: Props = $props();

	const styles = $derived(pinInputVariants({ variant, size }));
</script>

<!--
	Name it with a `Field` (its label names the group) or with `aria-label`; with `otp` and no name
	it is called "Verification code". Each cell is named "Digit 2 of 6" by the primitive.
-->
<PinInputPrimitive.Root
	bind:value
	bind:element
	{length}
	class={styles.root({ class: className })}
	{...restProps}
>
	{#each { length }, index (index)}
		{#if split && index === split}
			<span class={styles.separator()} aria-hidden="true"></span>
		{/if}
		<PinInputPrimitive.Cell {index} class={styles.cell()} />
	{/each}
</PinInputPrimitive.Root>

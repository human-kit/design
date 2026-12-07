<script lang="ts" module>
	import { tv, type VariantProps } from '@registry/lib/utils';
	import { field, fieldSize } from '@registry/lib/field-recipe';

	/**
	 * The box of the input, with a minus and a plus at its start and the number at its end, so a
	 * column of them lines up by its units and the buttons stay put while it grows. The buttons sit
	 * 2px inside the box, square, quiet until the pointer is on them; they take no tab stop, since
	 * the arrow keys step the number. The ring follows the focus anywhere in the box.
	 */
	export const numberFieldVariants = tv({
		slots: {
			group: [
				'flex w-full min-w-0 items-center gap-px ps-0.5',
				field.box.within,
				'data-invalid:shadow-invalid data-invalid:focus-within:shadow-invalid-focus'
			],
			input: [
				'h-full min-w-0 flex-1 bg-transparent ps-1.5 text-end text-ink tabular-nums outline-hidden placeholder:text-ink-subtle',
				'data-disabled:cursor-not-allowed data-readonly:cursor-default'
			],
			stepper: [
				'grid shrink-0 cursor-pointer place-items-center text-ink-muted outline-hidden',
				'transition-ink data-hovered:bg-hover data-hovered:text-ink data-pressed:bg-ink/8',
				'data-disabled:cursor-not-allowed data-disabled:text-ink-subtle data-disabled:bg-transparent',
				'data-readonly:hidden [&_svg]:pointer-events-none'
			]
		},
		variants: {
			variant: {
				default: { group: field.looks.within.default },
				filled: { group: field.looks.within.filled },
				ghost: { group: field.looks.within.ghost },
				underline: {
					group: [
						field.looks.within.underline,
						'ps-0 data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:focus-within:shadow-invalid-focus-line'
					]
				}
			},
			size: {
				sm: { group: fieldSize.box.sm, input: fieldSize.end.sm, stepper: fieldSize.addon.sm },
				default: {
					group: fieldSize.box.default,
					input: fieldSize.end.default,
					stepper: fieldSize.addon.default
				},
				lg: { group: fieldSize.box.lg, input: fieldSize.end.lg, stepper: fieldSize.addon.lg }
			}
		},
		// The number of a line ends where the line does.
		compoundVariants: [{ variant: 'underline', class: { input: 'pe-0' } }],
		defaultVariants: { variant: 'default', size: 'default' }
	});

	export type NumberFieldVariant = NonNullable<VariantProps<typeof numberFieldVariants>['variant']>;
	export type NumberFieldSize = NonNullable<VariantProps<typeof numberFieldVariants>['size']>;
</script>

<script lang="ts">
	import { NumberField as NumberFieldPrimitive } from '@human-kit/ui/numberfield';
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof NumberFieldPrimitive.Root>, 'children'> & {
		variant?: NumberFieldVariant;
		size?: NumberFieldSize;
		/** Goes on the input, so a `<label for>` (or a `Field`) names it. */
		id?: string;
		placeholder?: string;
		'aria-label'?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
		/** The minus and the plus. Leave them out where the number is mostly typed. */
		steppers?: boolean;
	};

	let {
		value = $bindable(),
		variant = 'default',
		size = 'default',
		id,
		placeholder,
		'aria-label': ariaLabel,
		'aria-labelledby': labelledBy,
		'aria-describedby': describedBy,
		steppers = true,
		class: className,
		...restProps
	}: Props = $props();

	const styles = $derived(numberFieldVariants({ variant, size }));
</script>

<NumberFieldPrimitive.Root bind:value {...restProps}>
	<NumberFieldPrimitive.Group class={styles.group({ class: className })}>
		{#if steppers}
			<NumberFieldPrimitive.Decrement class={styles.stepper()}
				><Minus /></NumberFieldPrimitive.Decrement
			>
			<NumberFieldPrimitive.Increment class={styles.stepper()}
				><Plus /></NumberFieldPrimitive.Increment
			>
		{/if}
		<NumberFieldPrimitive.Input
			{id}
			{placeholder}
			aria-label={ariaLabel}
			aria-labelledby={labelledBy}
			aria-describedby={describedBy}
			class={styles.input()}
		/>
	</NumberFieldPrimitive.Group>
</NumberFieldPrimitive.Root>

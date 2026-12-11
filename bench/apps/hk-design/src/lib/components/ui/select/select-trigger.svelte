<script lang="ts">
	import { Select as SelectPrimitive } from '@human-kit/ui/select';
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import type { ComponentProps, Snippet } from 'svelte';
	import { cn } from '#lib/utils.ts';
	import { buttonVariants } from '#lib/components/ui/button/index.ts';
	import { inputVariants, type InputSize, type InputVariant } from '#lib/components/ui/input/index.ts';

	type Props = Omit<ComponentProps<typeof SelectPrimitive.Trigger>, 'children'> & {
		/** The look of the field, the same as an input's. */
		variant?: InputVariant;
		size?: InputSize;
		/**
		 * A field among fields, or a button among buttons: in a toolbar or a dock the trigger is the
		 * kit's button of the same weight as `variant`, the outline, the filled or the ghost one.
		 */
		look?: 'field' | 'button';
		/** The content of the trigger. The default is the selected value. */
		children?: Snippet;
	};

	let {
		variant = 'default',
		size = 'default',
		look = 'field',
		class: className,
		children: content,
		...restProps
	}: Props = $props();

	// As a button, each look of a field is the button of the same weight: the white box is the
	// outline button, the grey the filled one. A line under a button reads as a link, thus the
	// underline is the ghost button there.
	const buttonLook = {
		default: 'outline',
		filled: 'filled',
		ghost: 'ghost',
		underline: 'ghost'
	} as const;
	// Its list open, the button holds its pressed state, as a menu's trigger: the ring does not.
	const buttonOpen = {
		outline:
			'data-[state=open]:bg-surface-pressed data-[state=open]:shadow-control-pressed data-[state=open]:text-ink',
		filled: 'data-[state=open]:bg-ink/9',
		ghost: 'data-[state=open]:bg-hover data-[state=open]:text-ink'
	} as const;
	const buttonVariant = $derived(buttonLook[variant]);
</script>

<!--
	The trigger is drawn as a field by default: in a form it sits among inputs and reads as one of
	them. With `look="button"` it is the kit's button instead, for a toolbar, pressed while open. It keeps the focus ring while its list is open, since the focus is still its own.
-->
<SelectPrimitive.Trigger
	class={look === 'button'
		? buttonVariants({
				variant: buttonVariant,
				size,
				// An inline box sits on the baseline of the root's line, which then stands a pixel
				// taller than the button and pushes it down in a row. At the top it is as tall.
				class: cn(buttonOpen[buttonVariant], 'gap-1 align-top [&_svg]:size-3.5', className)
			})
		: inputVariants({
				variant,
				size,
				class: cn(
					'flex cursor-pointer items-center justify-between gap-1.5 text-left',
					'data-[state=open]:shadow-focus data-placeholder:text-ink-subtle',
					// A line has its halo under it only, as on its focus.
					variant === 'underline' &&
						'data-[state=open]:border-primary data-[state=open]:shadow-focus-line',
					'[&_svg]:pointer-events-none [&_svg]:shrink-0',
					className
				)
			})}
	{...restProps}
>
	{#snippet children({ open })}
		{#if content}
			{@render content()}
		{:else}
			<SelectPrimitive.Value class="min-w-0 truncate" />
		{/if}
		<ChevronDown
			aria-hidden="true"
			class={cn(
				'text-ink-subtle size-3.5 transition-transform duration-150 motion-reduce:transition-none',
				open && 'rotate-180'
			)}
		/>
	{/snippet}
</SelectPrimitive.Trigger>

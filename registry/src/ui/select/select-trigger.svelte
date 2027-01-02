<script lang="ts">
	import { Select as SelectPrimitive, useSelectContext } from '@human-kit/ui/select';
	import ChevronsUpDown from '@lucide/svelte/icons/chevrons-up-down';
	import type { ComponentProps, Snippet } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';
	import { buttonVariants } from '@registry/ui/button';
	import { inputVariants, type InputSize, type InputVariant } from '@registry/ui/input';

	type Props = Omit<ComponentProps<typeof SelectPrimitive.Trigger>, 'children'> & {
		/**
		 * The look, the same as an input's: `filled` when none is given. As a button it names the
		 * kit's button; inline, the light mark around the value, and with none, no mark.
		 */
		variant?: InputVariant;
		size?: InputSize;
		/**
		 * A field among fields, a button among buttons, or a value in a line of text. `button`, for
		 * a toolbar or a dock, is the kit's button named by `variant`, at its height. `inline`, for
		 * the end of a row of a settings list or inside a sentence, is the value and its chevron, as
		 * tall as the line: bare, or with `variant`, a light mark around it.
		 */
		look?: 'field' | 'button' | 'inline';
		/**
		 * Opens the phone's own picker instead of the kit's list: a real `<select>`, drawn as this
		 * trigger, under it. `touch` on a touch device only (a coarse pointer, or
		 * `data-density="touch"`), `always` everywhere. It needs `items` on the root, which give
		 * its options, and the single mode; the value, the name, the form and `disabled` stay the
		 * root's. Off by default.
		 */
		native?: 'touch' | 'always';
		/** The content of the trigger. The default is the selected value. */
		children?: Snippet;
	};

	let {
		variant,
		size = 'default',
		look = 'field',
		native,
		class: className,
		children: content,
		...restProps
	}: Props = $props();

	const fieldLook = $derived(variant ?? 'filled');

	// As a button, each look is the button of that name; `default` is `filled` under its old name.
	// A line under a button reads as a link, thus the underline is the ghost button there.
	const buttonLook = {
		default: 'filled',
		filled: 'filled',
		outline: 'outline',
		ghost: 'ghost',
		underline: 'ghost'
	} as const;
	// Its list open, the button holds its pressed fill, as a menu's trigger: the ring does not, nor
	// the shrink of the theme's `press`, which is the finger's alone.
	const buttonOpen = {
		outline:
			'data-[state=open]:bg-control-pressed data-[state=open]:shadow-control-pressed data-[state=open]:text-ink',
		filled: 'data-[state=open]:bg-filled-pressed',
		ghost: 'data-[state=open]:bg-hover data-[state=open]:text-ink'
	} as const;
	const buttonVariant = $derived(buttonLook[fieldLook]);
	const asButton = $derived(look === 'button');
	const inline = $derived(look === 'inline');

	// An inline value steps its text with `size`, not a box: it has no height of its own.
	const inlineText = { sm: density.text.meta, default: density.text.row, lg: density.text.title };
	// A mark's padding is taken back from the line, so it makes no row or sentence taller.
	const marked = '-my-0.5 px-1.5 py-0.5 touch:px-2';
	const inlineMark = {
		default: `${marked} bg-ink/6 text-ink hovered:bg-ink/10 data-[state=open]:bg-ink/10`,
		filled: `${marked} bg-ink/6 text-ink hovered:bg-ink/10 data-[state=open]:bg-ink/10`,
		outline: `${marked} inset-ring inset-ring-line text-ink hovered:bg-hover data-[state=open]:bg-hover`,
		ghost: `${marked} text-ink hovered:bg-hover data-[state=open]:bg-hover`,
		underline: '[&>span]:underline [&>span]:decoration-line-strong [&>span]:underline-offset-4'
	} as const;
	// A marked value has a quiet chevron beside it; bare, both are one ink.
	const marks = $derived(variant !== undefined && variant !== 'underline');

	const ctx = useSelectContext('Select.Trigger');
	// Native everywhere draws no trigger of the kit; native on touch draws both, one hidden by CSS,
	// so the server's page is right on either device and nothing swaps as it hydrates.
	const nativeOnly = $derived(native === 'always' && ctx.selectionMode === 'single');
	const selectedKey = $derived(ctx.selectedKeys.values().next().value);
	let nativeFocus = $state({ focused: false, visible: false });
	let nativeHovered = $state(false);

	// A read-only trigger opens nothing, so it offers no hand.
	const readOnlyCursor = 'data-readonly:cursor-default';

	const triggerClass = $derived(
		inline
			? cn(
					'relative inline-flex max-w-full min-w-0 cursor-pointer items-center gap-1 rounded-[var(--control-radius-sm,0.375rem)] corner-control text-start align-baseline',
					// As tall as its line to the eye; a finger or a pointer has more to meet.
					'after:absolute after:inset-x-0 after:-inset-y-0.5 touch:after:-inset-y-2.5',
					inlineText[size],
					'text-ink-muted transition-ink outline-hidden select-none',
					'hovered:text-ink data-[state=open]:text-ink data-focus-visible:shadow-focus',
					variant && inlineMark[variant],
					'data-placeholder:text-ink-subtle data-disabled:cursor-not-allowed data-disabled:opacity-45',
					'[&_svg]:pointer-events-none [&_svg]:shrink-0',
					className
				)
			: asButton
				? buttonVariants({
						variant: buttonVariant,
						size,
						// A button sits on the baseline of the root's line, which then stands a pixel taller
						// than the button and pushes it down in a row. At the top it is as tall.
						class: cn(buttonOpen[buttonVariant], 'gap-1 align-top [&_svg]:size-3.5', className)
					})
				: // A field, as an input: it has no `press`, a box to type in does not give under a finger.
					inputVariants({
						variant: fieldLook,
						size,
						class: cn(
							'flex cursor-pointer items-center justify-between gap-1.5 text-start',
							'data-[state=open]:shadow-focus data-placeholder:text-ink-subtle',
							// A line has its halo under it only, as on its focus.
							fieldLook === 'underline' &&
								'data-[state=open]:border-primary data-[state=open]:shadow-focus-line',
							'[&_svg]:pointer-events-none [&_svg]:shrink-0',
							className
						)
					})
	);
</script>

<!--
	The trigger is drawn as a field by default: in a form it sits among inputs and reads as one of
	them. With `look="button"` it is the kit's button instead, for a toolbar, pressed while open. It keeps the focus ring while its list is open, since the focus is still its own.
-->
{#if !nativeOnly}
	<SelectPrimitive.Trigger
		class={cn(readOnlyCursor, triggerClass, native === 'touch' && 'touch:hidden')}
		{...restProps}
	>
		{#if content}
			{@render content()}
		{:else}
			<SelectPrimitive.Value class="min-w-0 truncate" />
		{/if}
		{@render chevron()}
	</SelectPrimitive.Trigger>
{/if}

<!-- Two chevrons that do not turn: a select is told from a combobox at a glance. -->
{#snippet chevron()}
	<ChevronsUpDown
		aria-hidden="true"
		class={cn(
			'text-ink-subtle',
			inline
				? cn(density.icon.default, !marks && 'text-current')
				: !asButton
					? 'touch:size-[var(--icon-size,1rem)] size-3.5'
					: 'size-3.5',
			// A read-only value cannot be opened. A field keeps the room, so its text does not
			// move; an inline value gives it back and ends where the other values of its list do.
			ctx.isReadOnly && (inline ? 'hidden' : 'invisible')
		)}
	/>
{/snippet}

{#if native && ctx.selectionMode === 'single'}
	<!--
		The phone's own picker: the trigger's look, its value and its chevron, and over all of it a
		native `<select>` that cannot be seen, so a tap anywhere on the box opens it. Its focus and
		its pointer are said on the box in the data attributes the trigger's styles read. It sends
		nothing with a form: the root's own native control does, with the root's `name`.
	-->
	<span
		class={cn(
			readOnlyCursor,
			triggerClass,
			'relative',
			native === 'touch' && (look === 'field' ? 'touch:flex hidden' : 'touch:inline-flex hidden')
		)}
		data-native-select
		data-focused={nativeFocus.focused || undefined}
		data-focus-visible={nativeFocus.visible || undefined}
		data-hovered={nativeHovered || undefined}
		data-disabled={ctx.isDisabled || undefined}
		data-readonly={ctx.isReadOnly || undefined}
		data-invalid={ctx.isInvalid || undefined}
		data-placeholder={selectedKey === undefined || undefined}
	>
		<span class="min-w-0 truncate">
			{selectedKey === undefined ? ctx.placeholder : ctx.getLabel(selectedKey)}
		</span>
		{@render chevron()}
		<select
			class="absolute inset-0 size-full cursor-pointer appearance-none text-base opacity-0 disabled:cursor-not-allowed"
			id={nativeOnly ? ctx.triggerId : undefined}
			aria-label={ctx.ariaLabel}
			aria-labelledby={ctx.labelId ?? ctx.ariaLabelledBy}
			aria-describedby={ctx.ariaDescribedBy}
			aria-invalid={ctx.isInvalid || undefined}
			aria-required={ctx.isRequired || undefined}
			disabled={ctx.isDisabled || ctx.isReadOnly}
			value={selectedKey === undefined ? '' : String(selectedKey)}
			onchange={(event) => {
				const raw = event.currentTarget.value;
				const key = ctx.orderedKeys.find((candidate) => String(candidate) === raw);
				if (key !== undefined) ctx.commitSelection(new Set([key]));
			}}
			onfocus={(event) => {
				nativeFocus = { focused: true, visible: event.currentTarget.matches(':focus-visible') };
			}}
			onblur={() => (nativeFocus = { focused: false, visible: false })}
			onpointerenter={() => (nativeHovered = true)}
			onpointerleave={() => (nativeHovered = false)}
		>
			<option value="" disabled hidden={selectedKey !== undefined}>{ctx.placeholder}</option>
			{#each ctx.orderedKeys as key (key)}
				<option value={String(key)} disabled={ctx.disabledKeys.has(key)}>{ctx.getLabel(key)}</option
				>
			{/each}
		</select>
	</span>
{/if}

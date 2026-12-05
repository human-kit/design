<script lang="ts" module>
	/** What the field hands its control: spread it on the control, `<Input.Root {...control} />`. */
	export type FieldControlProps = {
		id: string;
		invalid: boolean;
		required: boolean;
		disabled: boolean;
		/**
		 * The label's id. A control that is not an `<input>` (a select's trigger) is named
		 * through it, since its own id is not the one the label points at.
		 */
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
	};
</script>

<script lang="ts">
	import { cn } from '@registry/lib/utils';
	import type { Snippet } from 'svelte';
	import FieldLabel from './field-label.svelte';
	import { fieldLabelVariants, fieldMessageVariants, fieldRequiredMarkClass } from './recipes';

	type Props = {
		/** The name over the control. */
		label?: string;
		/** A hint under the control. An error takes its place while there is one. */
		description?: string;
		/** What is wrong with the value. Turns the label and the control red. */
		error?: string;
		required?: boolean;
		disabled?: boolean;
		/**
		 * The control is a set of options (a checkbox or a radio group). The label names the set
		 * through `aria-labelledby` instead of pointing at one input, and sits a step further off.
		 */
		group?: boolean;
		/**
		 * Where the label goes: over the control, or in a column beside it, on the control's first
		 * line. The column is as wide as the label, or `--field-label-width` where a form sets it,
		 * so its labels line up.
		 */
		orientation?: 'vertical' | 'horizontal';
		/** The control's id. One is made up when none is given. */
		id?: string;
		class?: string;
		/**
		 * The control. It receives its id, its state and the id of the line under it, so the
		 * label names it and a screen reader reads the hint or the error with it.
		 */
		children: Snippet<[FieldControlProps]>;
	};

	let {
		label,
		description,
		error,
		required = false,
		disabled = false,
		group = false,
		orientation = 'vertical',
		id,
		class: className,
		children
	}: Props = $props();

	const uid = $props.id();
	const controlId = $derived(id ?? `field-${uid}`);
	const invalid = $derived(Boolean(error));
	const labelId = $derived(`${controlId}-label`);
	const messageId = $derived(`${controlId}-message`);
	const hasMessage = $derived(Boolean(error || description));

	const horizontal = $derived(orientation === 'horizontal');
	// Over the control, a step above it. Beside it, on its first line: centred on a 26px field,
	// or level with the first option of a set, as tall as the label.
	const labelClass = $derived(
		horizontal ? (group ? 'self-start' : 'self-start py-[3.5px]') : group ? 'mb-2' : 'mb-1'
	);

	const control = $derived<FieldControlProps>({
		id: controlId,
		invalid,
		required,
		disabled,
		'aria-labelledby': label ? labelId : undefined,
		'aria-describedby': hasMessage ? messageId : undefined
	});
</script>

{#snippet name()}
	{#if label && group}
		<!-- A <label> names one control, and the name of a set is its question: a span it points at. -->
		<span id={labelId} class={fieldLabelVariants({ invalid, disabled, class: labelClass })}
			>{label}{#if required}<span class={fieldRequiredMarkClass} aria-hidden="true">&nbsp;⋆</span
				>{/if}</span
		>
	{:else if label}
		<FieldLabel id={labelId} for={controlId} {invalid} {disabled} {required} class={labelClass}
			>{label}</FieldLabel
		>
	{/if}
{/snippet}

{#snippet body()}
	{@render children(control)}
	<!--
		One line for the hint and the error: it changes its words and its colour, and stays where it
		is, so a field that goes wrong neither jumps nor pushes the form down.
	-->
	{#if hasMessage}
		<p
			id={messageId}
			class={fieldMessageVariants({
				tone: error ? 'error' : 'hint',
				class: cn(group ? 'mt-2' : 'mt-1', !error && disabled && group && 'opacity-45')
			})}
		>
			{error || description}
		</p>
	{/if}
	<!-- Mounted before there is anything to say, so the error is announced the moment it comes. -->
	<span role="alert" class="sr-only">{error}</span>
{/snippet}

<!-- One tree for both: turning the field around moves its parts, it does not make new ones. -->
<div
	class={cn(
		horizontal
			? 'grid grid-cols-[var(--field-label-width,max-content)_minmax(0,1fr)] gap-x-3'
			: 'flex flex-col',
		'min-w-0',
		className
	)}
>
	{@render name()}
	<div class="col-start-2 flex min-w-0 flex-col">{@render body()}</div>
</div>

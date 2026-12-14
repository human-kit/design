<script lang="ts" module>
	/** What a row hands its control: spread it on the control, `<Switch.Root {...control} />`. */
	export type SettingsListControlProps = {
		id: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
	};
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { settingsListVariants } from './settings-list-variants';
	import { useSettingsListContext } from './context';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'children'> & {
		class?: string;
		/** The name of the setting, at the start of the row. */
		label?: string;
		/** A line under the label. */
		description?: string;
		/**
		 * The control leads the row instead of ending it: a checkbox or a radio, which mark the
		 * row they start. A switch, a value or a select ends its row.
		 */
		leading?: boolean;
		/** The control's id. One is made up when none is given. */
		id?: string;
		/**
		 * The value or the control. It receives the control's id and the ids of the label and the
		 * description, so the label names it and a tap on the row reaches it.
		 */
		children?: Snippet<[SettingsListControlProps]>;
	};

	let {
		label,
		description,
		leading = false,
		id,
		class: className,
		children,
		...restProps
	}: Props = $props();

	const context = useSettingsListContext();
	const uid = $props.id();
	const controlId = $derived(id ?? `settings-row-${uid}`);
	const labelId = $derived(`${controlId}-label`);
	const descriptionId = $derived(`${controlId}-description`);

	const control = $derived<SettingsListControlProps>({
		id: controlId,
		'aria-labelledby': label ? labelId : undefined,
		'aria-describedby': description ? descriptionId : undefined
	});

	const styles = $derived(settingsListVariants({ variant: context.variant, leading }));
</script>

{#snippet slot()}
	<span class={styles.slot()}>{@render children?.(control)}</span>
{/snippet}

<div data-settings-row class={styles.row({ class: className })} {...restProps}>
	{#if leading && children}{@render slot()}{/if}
	<div class={styles.text()}>
		{#if label}
			<label id={labelId} for={controlId} class={styles.label()}>{label}</label>
		{/if}
		{#if description}
			<p id={descriptionId} class={styles.rowDescription()}>{description}</p>
		{/if}
	</div>
	{#if !leading && children}{@render slot()}{/if}
</div>

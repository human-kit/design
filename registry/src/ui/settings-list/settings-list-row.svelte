<script lang="ts" module>
	/** What a row hands its control: spread it on the control, `<Switch.Root {...control} />`. */
	export type SettingsListControlProps = {
		id: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
	};
</script>

<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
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
		/**
		 * Where the row goes: its label is the link, which covers the row, and a chevron ends it.
		 * What `children` draws is then a value, not a control.
		 */
		href?: string;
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
		href,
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
	const valueId = $derived(`${controlId}-value`);

	const control = $derived<SettingsListControlProps>({
		id: controlId,
		'aria-labelledby': label ? labelId : undefined,
		'aria-describedby': description ? descriptionId : undefined
	});

	// A link reads its description and then the row's value.
	const linkDescribedBy = $derived(
		[description && descriptionId, children && !leading && valueId].filter(Boolean).join(' ') ||
			undefined
	);

	const styles = $derived(
		settingsListVariants({ variant: context.variant, leading, link: href !== undefined })
	);
</script>

{#snippet slot()}
	<span class={styles.slot()} id={href !== undefined && !leading ? valueId : undefined}>
		{@render children?.(control)}
	</span>
{/snippet}

<div data-settings-row class={styles.row({ class: className })} {...restProps}>
	{#if leading && children}{@render slot()}{/if}
	<div data-settings-row-body class={styles.body()}>
		<div class={styles.text()}>
			{#if label && href !== undefined}
				<a id={controlId} {href} aria-describedby={linkDescribedBy} class={styles.label()}>
					{label}
				</a>
			{:else if label}
				<label id={labelId} for={controlId} class={styles.label()}>{label}</label>
			{/if}
			{#if description}
				<p id={descriptionId} class={styles.rowDescription()}>{description}</p>
			{/if}
		</div>
		{#if !leading && children}{@render slot()}{/if}
		{#if href !== undefined}
			<ChevronRight class={styles.chevron()} aria-hidden="true" />
		{/if}
	</div>
</div>

<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { settingsListVariants } from './settings-list-variants';
	import { useSettingsListContext } from './context';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class' | 'title'> & {
		class?: string;
		/** The title over the box. It names the group to assistive technology. */
		title?: string;
		/** A line of help under the box. */
		description?: string;
	};

	let { title, description, class: className, children, ...restProps }: Props = $props();

	const context = useSettingsListContext();
	const uid = $props.id();
	const titleId = `settings-${uid}-title`;
	const descriptionId = `settings-${uid}-description`;

	const styles = $derived(settingsListVariants({ variant: context.variant }));
</script>

<!-- A group, not a region: a page of settings would otherwise be a page of landmarks. -->
<div
	role="group"
	data-settings-section
	aria-labelledby={title ? titleId : undefined}
	aria-describedby={description ? descriptionId : undefined}
	class={styles.section({ class: className })}
	{...restProps}
>
	{#if title}
		<div id={titleId} class={styles.title()}>{title}</div>
	{/if}
	<div class={styles.box()} data-settings-box>
		{@render children?.()}
	</div>
	{#if description}
		<p id={descriptionId} class={styles.description()}>{description}</p>
	{/if}
</div>

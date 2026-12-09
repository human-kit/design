<script lang="ts">
	import {
		alertVariants,
		type AlertVariant,
		type AlertSize,
		type AlertTone
	} from './alert-variants';
	import { useLabels } from '@registry/lib/labels';
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import CircleCheck from '@lucide/svelte/icons/circle-check';
	import Info from '@lucide/svelte/icons/info';
	import TriangleAlert from '@lucide/svelte/icons/triangle-alert';
	import X from '@lucide/svelte/icons/x';
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';

	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'class'> & {
		class?: string;
		/** `soft` is the old name of `tint`, kept so existing code keeps working. */
		variant?: AlertVariant | 'soft';
		size?: AlertSize;
		tone?: AlertTone;
		title?: string;
		/** The words under the title. */
		children?: Snippet;
		/**
		 * Buttons at the end of the first line, `size="sm"` (`size="default"` in a large alert).
		 * They drop under the words when the alert is narrow.
		 */
		actions?: Snippet;
		/** Your own mark in place of the kind's. `bar` draws none. */
		icon?: Snippet;
		/** Called by the close button; without it, there is none. */
		onDismiss?: () => void;
		/** The name of the close button, read aloud. */
		dismissLabel?: string;
	};

	let {
		variant = 'outline',
		size = 'default',
		tone = 'neutral',
		title,
		children,
		actions,
		icon,
		onDismiss,
		dismissLabel,
		class: className,
		...restProps
	}: Props = $props();

	const labels = useLabels();

	const resolvedVariant = $derived<AlertVariant>(variant === 'soft' ? 'tint' : variant);
	const styles = $derived(alertVariants({ variant: resolvedVariant, size, tone }));
	const marks = {
		neutral: Info,
		info: Info,
		success: CircleCheck,
		warning: TriangleAlert,
		danger: CircleAlert
	};
	const Mark = $derived(marks[tone]);
</script>

<!--
	No live role of its own: one on a message that is in the page from the start is read with the
	page, and once more on every change. For one shown in answer to the user, pass
	`role="alert"` (urgent) or `role="status"`.
-->
<div class={styles.root({ class: className })} {...restProps}>
	{#if resolvedVariant === 'bar'}
		<span class={styles.bar()} aria-hidden="true"></span>
	{:else}
		<span class={styles.icon()} aria-hidden="true">
			{#if icon}{@render icon()}{:else}<Mark />{/if}
		</span>
	{/if}
	<div class={styles.body()}>
		<div class={styles.content()}>
			{#if title}<p class={styles.title()}>{title}</p>{/if}
			{#if children}<div class={styles.description()}>{@render children()}</div>{/if}
		</div>
		{#if actions}<div class={styles.actions()}>{@render actions()}</div>{/if}
	</div>
	{#if onDismiss}
		<button
			type="button"
			class={styles.close()}
			aria-label={dismissLabel ?? labels.dismiss}
			onclick={onDismiss}
		>
			<X aria-hidden="true" />
		</button>
	{/if}
</div>

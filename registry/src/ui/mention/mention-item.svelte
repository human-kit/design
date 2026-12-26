<!-- eslint-disable-next-line @typescript-eslint/no-explicit-any -- a row is whatever the app gives as items, as in the primitive -->
<script lang="ts" generics="T = any">
	import { Mention as MentionPrimitive } from '@human-kit/ui/mention';
	import type { ComponentProps, Snippet } from 'svelte';
	import { mentionPopupStyles as styles } from './mention-variants';

	type Props = ComponentProps<typeof MentionPrimitive.Item<T>> & {
		/** An avatar or an icon before the label. */
		icon?: Snippet;
		/** A second, quieter text at the far end of the row: a handle, an email, what a command does. */
		description?: string;
	};

	let { class: className, icon, description, children, ...restProps }: Props = $props();
</script>

<!--
	A row of the menu: quiet at rest, up to ink while the arrows or the pointer are on it. The
	focus stays in the field, thus the active row is the grey alone.
-->
<MentionPrimitive.Item class={styles.item({ class: className })} {...restProps}>
	{#if icon}
		<span class={styles.icon()} aria-hidden="true">{@render icon()}</span>
	{/if}
	<span class={styles.text()}>
		<!-- Its own direction: on a right-to-left page a name in Latin script is cut at its end,
		     and a command keeps its slash before its word. -->
		<span class={styles.label()} dir="auto">{@render children?.()}</span>
		{#if description}
			<!-- The direction goes on a box inside: the outer one keeps the row's, which places it. -->
			<span class={styles.description()}>
				<span class="block truncate" dir="auto">{description}</span>
			</span>
		{/if}
	</span>
</MentionPrimitive.Item>

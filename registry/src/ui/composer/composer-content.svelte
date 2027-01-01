<script lang="ts">
	import { Composer as ComposerPrimitive } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import { isComposing } from '@registry/lib/composition';
	import { getComposerStyle } from './composer-context';
	import { composerVariants } from './composer-variants';
	import { markOverflow } from '@registry/lib/scroll-fade';

	type Props = ComponentProps<typeof ComposerPrimitive.Content> & {
		/** The lines it stands at while empty. A chat box keeps one, a comment box three. */
		minRows?: number;
		/** The lines it grows to before it scrolls. */
		maxRows?: number;
	};

	let {
		minRows = 1,
		maxRows = 10,
		class: className,
		style,
		element = $bindable(null),
		onkeydown,
		...restProps
	}: Props = $props();

	const look = getComposerStyle();
	const styles = $derived(composerVariants({ variant: look.variant, size: look.size }));
</script>

<!--
	The text. It grows with its lines from `minRows`, then scrolls; the server writes the value in
	the same markup and type, thus nothing moves when the editor takes it over. Mod+K opens the
	link editor when the toolbar has one.
-->
<ComposerPrimitive.Content
	bind:element
	{@attach markOverflow}
	class={styles.content({ class: className })}
	style="--composer-min-rows: {Math.max(1, minRows)}; --composer-max-rows: {Math.max(
		minRows,
		maxRows
	)};{style ? ` ${style}` : ''}"
	aria-invalid={look.invalid || undefined}
	onkeydown={(event) => {
		onkeydown?.(event);
		if (event.defaultPrevented || isComposing(event)) return;
		const mod = event.metaKey || event.ctrlKey;
		if (mod && !event.shiftKey && !event.altKey && event.key.toLowerCase() === 'k') {
			if (!look.openLink) return;
			event.preventDefault();
			look.openLink();
		}
	}}
	{...restProps}
/>

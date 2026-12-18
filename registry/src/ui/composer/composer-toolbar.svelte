<script lang="ts">
	import { Composer as ComposerPrimitive } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import { useLabels } from '@registry/lib/labels';
	import { getComposerStyle } from './composer-context';
	import { composerVariants } from './composer-variants';

	let {
		class: className,
		element = $bindable(null),
		'aria-label': ariaLabel,
		...restProps
	}: ComponentProps<typeof ComposerPrimitive.Toolbar> = $props();

	const labels = useLabels();
	const look = getComposerStyle();
	const styles = $derived(composerVariants({ variant: look.variant, size: look.size }));
</script>

<!--
	One tab stop; the arrows, Home and End move between its buttons. Above the text for a comment,
	in the bar below it for a chat. It never wraps into a second row: past its width it scrolls.
-->
<ComposerPrimitive.Toolbar
	bind:element
	class={styles.toolbar({ class: className })}
	aria-label={ariaLabel ?? (restProps['aria-labelledby'] ? undefined : labels.formatting)}
	{...restProps}
/>

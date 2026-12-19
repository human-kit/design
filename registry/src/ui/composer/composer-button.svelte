<script lang="ts">
	import { Composer as ComposerPrimitive } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import { getComposerStyle } from './composer-context';
	import { composerControlClass } from './composer-variants';

	let {
		class: className,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ComposerPrimitive.Button> = $props();

	const look = getComposerStyle();
</script>

<!-- A command (`undo`, `redo`, `unlink`) or a press of your own, with the toolbar's look. -->
<ComposerPrimitive.Button
	bind:element
	class={composerControlClass(look.size, className)}
	{...restProps}
/>

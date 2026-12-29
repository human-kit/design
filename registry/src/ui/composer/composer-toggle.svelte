<script lang="ts">
	import { Composer as ComposerPrimitive } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import { getComposerStyle } from './composer-context';
	import { composerControlClass } from './composer-variants';

	let {
		class: className,
		element = $bindable(null),
		...restProps
	}: ComponentProps<typeof ComposerPrimitive.Toggle> = $props();

	const look = getComposerStyle();
</script>

<!-- An icon alone: name it with `aria-label`, which stays the same in and out. -->
<ComposerPrimitive.Toggle
	bind:element
	class={composerControlClass(look.size, className)}
	{...restProps}
/>

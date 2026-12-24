<script lang="ts">
	import { Composer as ComposerPrimitive } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import ImagePlus from '@lucide/svelte/icons/image-plus';
	import { useLabels } from '@registry/lib/labels';
	import { getComposerStyle } from './composer-context';
	import { composerControlClass } from './composer-variants';

	let {
		class: className,
		element = $bindable(null),
		'aria-label': ariaLabel,
		children,
		...restProps
	}: ComponentProps<typeof ComposerPrimitive.UploadTrigger> = $props();

	const labels = useLabels();
	const look = getComposerStyle();
</script>

<!-- Opens the file picker; the root's `upload` sends what is picked. Off without `upload`. -->
<ComposerPrimitive.UploadTrigger
	bind:element
	class={composerControlClass(look.size, className)}
	aria-label={ariaLabel ?? labels.attachImages}
	{...restProps}
>
	{#if children}{@render children()}{:else}<ImagePlus aria-hidden="true" />{/if}
</ComposerPrimitive.UploadTrigger>

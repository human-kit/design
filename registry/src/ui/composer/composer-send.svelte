<script lang="ts">
	import { Composer as ComposerPrimitive, getComposerContext } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import { useLabels } from '@registry/lib/labels';
	import { getComposerStyle } from './composer-context';
	import { getSendBlock } from './composer-send-block';
	import { composerSendClass } from './composer-variants';

	type Props = Omit<ComponentProps<typeof ComposerPrimitive.Button>, 'command' | 'onPress'>;

	let {
		class: className,
		element = $bindable(null),
		disabled = false,
		'aria-label': ariaLabel,
		children,
		...restProps
	}: Props = $props();

	const labels = useLabels();
	const look = getComposerStyle();
	const composer = getComposerContext();

	// The key that sends waits on the same rule, in the root.
	const block = $derived(getSendBlock(composer));
</script>

<!-- The primary action of the box. It calls the root's `onSubmit`, as `submitOn`'s key does. -->
<ComposerPrimitive.Button
	bind:element
	class={composerSendClass(look.size, className)}
	disabled={disabled || block !== null}
	aria-describedby={block === 'uploading' || block === 'failed' ? look.noteId : undefined}
	aria-label={ariaLabel ?? labels.send}
	onPress={(ctx) => ctx.submit()}
	{...restProps}
>
	{#if children}{@render children()}{:else}<ArrowUp aria-hidden="true" />{/if}
</ComposerPrimitive.Button>

<script lang="ts">
	import { Composer as ComposerPrimitive, getComposerContext } from '@human-kit/ui/composer';
	import type { ComponentProps } from 'svelte';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import { useLabels } from '@registry/lib/labels';
	import { getComposerStyle } from './composer-context';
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

	// Nothing to send, or a file still on its way: the button waits. Enter waits on the same rule.
	const empty = $derived(composer.isEmpty && composer.attachments.length === 0);
	const blocked = $derived(disabled || empty || composer.uploading);
</script>

<!-- The primary action of the box. It calls the root's `onSubmit`, as `submitOn`'s key does. -->
<ComposerPrimitive.Button
	bind:element
	class={composerSendClass(look.size, className)}
	disabled={blocked}
	aria-label={ariaLabel ?? labels.send}
	onPress={(ctx) => ctx.submit()}
	{...restProps}
>
	{#if children}{@render children()}{:else}<ArrowUp aria-hidden="true" />{/if}
</ComposerPrimitive.Button>

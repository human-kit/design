<script lang="ts">
	import { toolbarVariants, type ToolbarVariant } from './toolbar-variants';
	import { Toolbar as ToolbarPrimitive } from '@human-kit/ui/toolbar';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof ToolbarPrimitive.Root>, 'class'> & {
		class?: string;
		variant?: ToolbarVariant;
	};

	let {
		variant = 'ghost',
		class: className,
		element = $bindable(null),
		...restProps
	}: Props = $props();

	const styles = $derived(toolbarVariants({ variant }));
</script>

<ToolbarPrimitive.Root bind:element class={styles.root({ class: className })} {...restProps} />

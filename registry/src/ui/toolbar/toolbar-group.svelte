<script lang="ts">
	import { toolbarVariants } from './toolbar-variants';
	import { Toolbar as ToolbarPrimitive } from '@human-kit/ui/toolbar';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof ToolbarPrimitive.Group>, 'class'> & { class?: string };

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();

	const styles = toolbarVariants();
</script>

<ToolbarPrimitive.Group bind:element class={styles.group({ class: className })} {...restProps} />

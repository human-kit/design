<script lang="ts">
	import { toolbarVariants } from './toolbar-variants';
	import { Toolbar as ToolbarPrimitive } from '@human-kit/ui/toolbar';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof ToolbarPrimitive.Separator>, 'class'> & {
		class?: string;
	};

	let { class: className, element = $bindable(null), ...restProps }: Props = $props();

	const styles = toolbarVariants();
</script>

<ToolbarPrimitive.Separator
	bind:element
	class={styles.separator({ class: className })}
	{...restProps}
/>

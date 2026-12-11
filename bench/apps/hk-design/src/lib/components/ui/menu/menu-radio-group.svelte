<script lang="ts">
	import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
	import type { ComponentProps } from 'svelte';
	import { cn } from '#lib/utils.ts';

	let {
		value = $bindable(),
		element = $bindable(null),
		class: className,
		...restProps
	}: ComponentProps<typeof MenuPrimitive.RadioGroup> = $props();
</script>

<!-- The rows of one choice: `role="group"`, named by a `Menu.GroupLabel` inside it, as any group. -->
<MenuPrimitive.RadioGroup
	bind:value
	bind:element
	class={cn('flex flex-col gap-0.5', className)}
	{...restProps}
/>

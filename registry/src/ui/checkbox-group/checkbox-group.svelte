<script lang="ts">
	import { CheckboxGroup as CheckboxGroupPrimitive } from '@human-kit/ui/checkbox-group';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { density } from '@registry/lib/density';

	type Props = ComponentProps<typeof CheckboxGroupPrimitive.Root> & {
		/** The choice is wrong: every box turns red. A `Field` around the group sets it from its `error`. */
		invalid?: boolean;
	};

	let {
		value = $bindable(),
		invalid = false,
		orientation = 'vertical',
		class: className,
		children,
		...restProps
	}: Props = $props();
</script>

<!--
	The set alone. Its question, a hint and an error are a `Field`'s, with `group`: the field names
	the set and links the line under it, as it does for any other control.
-->
<CheckboxGroupPrimitive.Root
	bind:value
	{orientation}
	aria-invalid={invalid || undefined}
	data-invalid={invalid || undefined}
	class={cn(
		'group/checkbox-group flex',
		orientation === 'horizontal' ? 'flex-row flex-wrap gap-x-5 gap-y-2' : 'flex-col gap-2.5',
		density.choice.group,
		className
	)}
	{...restProps}
>
	{@render children?.()}
</CheckboxGroupPrimitive.Root>

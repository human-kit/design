<script lang="ts">
	import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
	import type { ComponentProps } from 'svelte';
	import { cn } from '@registry/lib/utils';
	import { setMenuRadioGroup } from './menu-radio-context';

	type Props = ComponentProps<typeof MenuPrimitive.Group> & {
		/** The value of the row that is on. Bindable. */
		value?: string;
		/** Called when a row is chosen, with its value. */
		onValueChange?: (value: string) => void;
		/** Whether choosing a row closes the menu. Taken from `Menu.Root` (true) by default. */
		closeOnSelect?: boolean;
		/** Turns every row of the group off. */
		disabled?: boolean;
	};

	let {
		value = $bindable(),
		onValueChange,
		closeOnSelect,
		disabled = false,
		class: className,
		children,
		...restProps
	}: Props = $props();

	setMenuRadioGroup({
		get value() {
			return value;
		},
		get closeOnSelect() {
			return closeOnSelect;
		},
		get disabled() {
			return disabled;
		},
		select(next) {
			if (next === value) return;
			value = next;
			onValueChange?.(next);
		}
	});
</script>

<!--
	The rows of one choice: `role="group"`, named by a `Menu.GroupLabel` inside it, as any group.
-->
<MenuPrimitive.Group class={cn('flex flex-col gap-0.5', className)} {...restProps}>
	{@render children?.()}
</MenuPrimitive.Group>

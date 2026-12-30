<script lang="ts">
	import { pushPanels } from './motion';
	import NavigationMenuSheet from './navigation-menu-sheet.svelte';
	import { springBox } from '@registry/lib/material';
	import { navigationMenuVariants, type NavigationMenuVariant } from './navigation-menu-variants';
	import { presentationLatch, type Presentation } from '@registry/lib/presentation';
	import { NavigationMenu as NavigationMenuPrimitive } from '@human-kit/ui/navigation-menu';
	import type { ComponentProps } from 'svelte';

	type Props = Omit<ComponentProps<typeof NavigationMenuPrimitive.Root>, 'class'> & {
		class?: string;
		variant?: NavigationMenuVariant;
		/** The CSS class names of the box that holds the panels. */
		viewportClass?: string;
		/**
		 * How the panels show. `auto`, on a phone, is a sheet from the bottom of the screen;
		 * elsewhere a box under the bar. `popover` and `sheet` force one.
		 */
		presentation?: Presentation;
		/** In a sheet, the words of the list of all the names, and of the way back to it. */
		menuLabel?: string;
	};

	let {
		variant = 'ghost',
		class: className,
		viewportClass,
		presentation = 'auto',
		menuLabel = 'Menu',
		children,
		value = $bindable(),
		element = $bindable(null),
		onChange,
		...restProps
	}: Props = $props();

	const styles = $derived(navigationMenuVariants({ variant }));
	const latch = presentationLatch('popover');
	const sheet = $derived(latch(value != null, presentation) === 'sheet');
	// The panel stands off the bar's edge, not off the name inside it.
	const inset = $derived(
		value != null && variant === 'outline' && element
			? parseFloat(getComputedStyle(element).paddingTop) || 0
			: 0
	);
</script>

<!--
	The sheet stands outside the menu in the page, so the focus and the presses in it are not the
	menu's to close on: the sheet closes itself.
-->
<NavigationMenuPrimitive.Root
	bind:value
	bind:element
	onChange={(next, details) => {
		if (sheet && (details.reason === 'focus-out' || details.reason === 'outside-press')) {
			details.cancel();
		}
		onChange?.(next, details);
	}}
	class={styles.root({ class: className })}
	{...restProps}
	{@attach sheet ? undefined : pushPanels}
>
	{@render children?.()}
	<!-- Behind the sheet's scrim it shows nothing, and measuring for it costs the first frames. -->
	{#if !sheet}
		<NavigationMenuPrimitive.Indicator class={styles.indicator()} />
	{/if}
	{#if sheet}
		<NavigationMenuSheet
			open={value != null}
			onClose={() => (value = null)}
			root={element}
			title={menuLabel}
			viewportClass={styles.sheetViewport({ class: viewportClass })}
		/>
	{:else}
		<NavigationMenuPrimitive.Viewport
			placement={restProps.orientation === 'vertical' ? undefined : 'bottom-start'}
			offset={6 + inset}
			class={styles.viewport({ class: viewportClass })}
			{@attach springBox()}
		/>
	{/if}
</NavigationMenuPrimitive.Root>

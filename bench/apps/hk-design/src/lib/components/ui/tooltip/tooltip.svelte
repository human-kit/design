<script lang="ts">
	import { tooltipVariants } from './tooltip-variants';
	import { Tooltip as TooltipPrimitive } from '@human-kit/ui/tooltip';
	import type { ComponentProps } from 'svelte';
	import { getTooltipGroupContext } from './context';

	type ContentProps = ComponentProps<typeof TooltipPrimitive.Content>;

	type Props = {
		/** What the tooltip says: a description of the control, not its name. */
		text: string;
		/** The keys that do the same, written after the text: "⌘ B". */
		shortcut?: string;
		/**
		 * The element it describes. Any element that takes the focus: the tooltip listens to it
		 * rather than wrapping it, so the element keeps its own component. Get it with
		 * `bind:element`.
		 */
		anchor: HTMLElement | null;
		placement?: ContentProps['placement'];
		offset?: number;
		/** Milliseconds from the pointer resting on the element to the open. A focus from the keyboard opens at once. */
		delay?: number;
		disabled?: boolean;
		class?: string;
	};

	let {
		text,
		shortcut,
		anchor,
		placement = 'top',
		offset = 6,
		delay,
		disabled = false,
		class: className
	}: Props = $props();

	const styles = tooltipVariants();

	// Inside a `Tooltip.Group` the group draws one label for all of its tooltips: this one only
	// tells it what to say for its anchor.
	const group = getTooltipGroupContext();

	$effect(() => {
		if (!group) return;
		return group.register({
			get anchor() {
				return anchor;
			},
			get text() {
				return text;
			},
			get shortcut() {
				return shortcut;
			},
			get placement() {
				return placement;
			},
			get offset() {
				return offset;
			},
			get delay() {
				return delay;
			},
			get disabled() {
				return disabled;
			},
			get className() {
				return className;
			}
		});
	});
</script>

{#if !group}
	<TooltipPrimitive.Root triggerRef={anchor} {delay} {disabled}>
		<TooltipPrimitive.Content {placement} {offset} class={styles.content({ class: className })}>
			{text}
			{#if shortcut}
				<span class={styles.shortcut()}>{shortcut}</span>
			{/if}
		</TooltipPrimitive.Content>
	</TooltipPrimitive.Root>
{/if}

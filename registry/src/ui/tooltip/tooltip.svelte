<script lang="ts" module>
	import { tv } from '@registry/lib/utils';

	// The pieces of the dark label, shared by the tooltip alone and by the one a group moves.
	const paint = 'rounded-lg bg-ink shadow-lg inset-shadow-[0_1px_0_oklch(1_0_0/0.14)]';
	const type = 'text-caption leading-4 font-medium text-canvas';
	const layout = 'inline-flex items-baseline gap-1.5 px-2 py-1';
	const fade = [
		'data-entering:animate-in data-entering:fade-in-0 data-entering:animation-duration-[100ms]',
		'data-exiting:animate-out data-exiting:fade-out-0 data-exiting:animation-duration-[80ms]'
	];

	/**
	 * A dark label beside what it describes, lit along its top: short, never anything to press.
	 * Ink on the canvas colour, so it is dark on a light page and light on a dark one.
	 */
	export const tooltipVariants = tv({
		slots: {
			// As wide as its words up to 256px, then it wraps: not squeezed by the edge it floats near.
			content: ['z-50 w-max max-w-64', layout, type, paint, fade],
			// The keys that do the same, quieter than the text.
			shortcut: 'shrink-0 font-normal text-canvas/65 tabular-nums',
			// The label of a group: the box sits where the label lands, and the paint and the words
			// inside it travel from the last control to this one.
			glide: ['z-50 flex w-max max-w-64', type, fade],
			shell: 'relative isolate flex',
			surface: ['pointer-events-none absolute inset-0 -z-10', paint],
			words: layout
		}
	});
</script>

<script lang="ts">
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

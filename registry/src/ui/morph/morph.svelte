<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLAttributes } from 'svelte/elements';
	import { cn } from '@registry/lib/utils';
	import { MORPH_DURATION, MORPH_EASING, play, snapshot, type MorphSnapshot } from './morph';

	/**
	 * Wraps any piece of UI and eases changes inside it — size, layout, surface paint and parts
	 * coming or going — whenever `watch` changes. Uses `display: contents` by default so it adds
	 * no layout box of its own, and does nothing when reduced motion is preferred.
	 */
	type Props = Omit<HTMLAttributes<HTMLDivElement>, 'class'> & {
		/**
		 * The reactive value (or array / object of values) whose changes trigger a morph. Pass
		 * every piece of state that changes what is drawn inside: `watch={[variant, tone]}`.
		 */
		watch: unknown;
		/** Duration of the morph, in milliseconds. */
		duration?: number;
		/** CSS easing function for the morph. */
		easing?: string;
		/** Turns the morph off while keeping the wrapper in place. */
		disabled?: boolean;
		/** The wrapper element, for measuring or calling `snapshot`/`play` by hand. */
		element?: HTMLDivElement | null;
		class?: string;
		children?: Snippet;
	};

	let {
		watch,
		duration = MORPH_DURATION,
		easing = MORPH_EASING,
		disabled = false,
		element = $bindable(null),
		class: className,
		children,
		...restProps
	}: Props = $props();

	/** Reads every nested key of plain objects and arrays so `$state` mutations are tracked. */
	function track(value: unknown, depth = 0, seen: unknown[] = []): void {
		if (!value || typeof value !== 'object' || depth > 4 || seen.includes(value)) return;
		seen.push(value);
		if (Array.isArray(value)) {
			for (let i = 0; i < value.length; i++) track(value[i], depth + 1, seen);
			return;
		}
		const proto = Object.getPrototypeOf(value);
		if (proto !== Object.prototype && proto !== null) return;
		for (const key in value as Record<string, unknown>) {
			track((value as Record<string, unknown>)[key], depth + 1, seen);
		}
	}

	let initialized = false;
	let before: MorphSnapshot | null = null;

	$effect.pre(() => {
		track(watch);
		if (!initialized || disabled || !element) {
			before = null;
			return;
		}
		before = snapshot(element);
	});

	$effect(() => {
		track(watch);
		if (!initialized) {
			initialized = Boolean(element);
			before = null;
			return;
		}
		if (element && before && !disabled) {
			play(element, before, { duration, easing });
		}
		before = null;
	});
</script>

<div bind:this={element} class={cn('contents', className)} {...restProps}>
	{@render children?.()}
</div>

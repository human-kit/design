<script lang="ts">
	import { onDestroy } from 'svelte';
	import { HUES } from './hues';

	/**
	 * The hue of the primary, changed for the whole page with a press. It shows what the one
	 * file of tokens does: every part on the page is repainted at once. With a `label` the
	 * swatches say what they are and nothing after them changes width, so a group that hangs
	 * from the right edge stays where it is. Without one, the name of the hue follows them.
	 */
	let { hue = $bindable(277), label }: { hue?: number; label?: string } = $props();

	// The page shows the swatches twice, and each group of radios needs a name of its own.
	const id = $props.id();

	const name = $derived(HUES.find((option) => option.hue === hue)?.name ?? '');

	$effect(() => {
		const root = document.documentElement;
		root.classList.toggle('repaint', hue !== 277);
		root.style.setProperty('--hue', String(hue));
	});

	onDestroy(() => {
		if (typeof document === 'undefined') return;
		document.documentElement.classList.remove('repaint');
		document.documentElement.style.removeProperty('--hue');
	});
</script>

<div class="flex items-center gap-3">
	{#if label}
		<span class="text-small text-ink-muted" aria-hidden="true">{label}</span>
	{/if}
	<!-- Each swatch is a 24px target round a 14px dot; the picked one wears a ring of its colour. -->
	<div role="radiogroup" aria-label="The hue of the primary" class="-mx-1.25 flex">
		{#each HUES as option (option.hue)}
			<label class="relative grid size-6 cursor-pointer place-items-center" title={option.name}>
				<input
					type="radio"
					name="hue-{id}"
					value={option.hue}
					bind:group={hue}
					aria-label={option.name}
					class="peer absolute inset-0 cursor-pointer opacity-0"
				/>
				<span
					class="swatch size-3.5 rounded-full"
					style="--swatch: oklch(0.55 0.2 {option.hue})"
					aria-hidden="true"
				></span>
			</label>
		{/each}
	</div>
	{#if !label}
		<span class="text-small text-ink-muted" aria-hidden="true">{name}</span>
	{/if}
</div>

<style>
	/* The ring of the picked swatch is an outline, in its own colour: the gap between the two
	   shows whatever the swatches stand on, a sheet or the page. */
	.swatch {
		background: var(--swatch);
	}

	input:checked + .swatch {
		outline: 1.5px solid var(--swatch);
		outline-offset: 2px;
	}

	input:focus-visible + .swatch {
		box-shadow: 0 0 0 6px color-mix(in oklch, var(--swatch) 24%, transparent);
	}

	/* The six tokens of the primary, with the hue taken from the page. The values are those of
	   the theme of the kit; only the hue moves. */
	:global(:root.repaint) {
		--primary: oklch(0.55 0.2 var(--hue));
		--primary-hover: oklch(0.5 0.2 var(--hue));
		--primary-edge: oklch(0.45 0.2 var(--hue));
		--primary-soft: oklch(0.97 0.025 var(--hue));
		--primary-line: oklch(0.87 0.07 var(--hue));
		--primary-ink: oklch(0.5 0.2 var(--hue));
	}

	:global(.dark.repaint) {
		--primary: oklch(0.5 0.15 var(--hue));
		--primary-hover: oklch(0.55 0.15 var(--hue));
		--primary-edge: oklch(0.42 0.13 var(--hue));
		--primary-soft: oklch(0.27 0.045 var(--hue));
		--primary-line: oklch(0.42 0.1 var(--hue));
		--primary-ink: oklch(0.8 0.12 var(--hue));
	}
</style>

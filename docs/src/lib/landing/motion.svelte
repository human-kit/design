<script lang="ts">
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import * as Button from '@registry/ui/button';
	import * as Switch from '@registry/ui/switch';
	import { reducedMotion } from '$lib/motion';
	import { SPRING, SPRING_MS } from './spring';

	/**
	 * The kit's spring, drawn and played. At one side the curve of `--ease-spring`, with a dot that
	 * runs along it; at the other a block that crosses a rule on that same curve, a hair past its
	 * mark and back. Both rest where the move ends, so the page reads the same without scripts.
	 */
	const WIDTH = 176;
	const HEIGHT = 120;
	// The height of a whole move: the rest above it is the room the spring runs past its mark.
	const UNIT = 96;
	const curve = SPRING.map(
		([progress, time], index) =>
			`${index ? 'L' : 'M'}${((time / 100) * WIDTH).toFixed(1)} ${(HEIGHT - progress * UNIT).toFixed(1)}`
	).join('');

	let slow = $state(false);
	let stage = $state<HTMLElement | null>(null);
	let track = $state<HTMLElement | null>(null);
	let block = $state<HTMLElement | null>(null);
	let across = $state<HTMLElement | null>(null);
	let up = $state<HTMLElement | null>(null);

	let running: Animation[] = [];

	function play() {
		if (!track || !block || !across || !up || reducedMotion()) return;
		for (const animation of running) animation.cancel();
		// The token itself, as the theme declares it: the page plays what the kit plays.
		const easing = getComputedStyle(block).getPropertyValue('--ease-spring').trim() || 'ease-out';
		const travel = block.offsetLeft;
		const timing = { duration: SPRING_MS * (slow ? 4 : 1), delay: 120, fill: 'backwards' } as const;
		running = [
			block.animate({ translate: [`${-travel}px 0`, '0 0'] }, { ...timing, easing }),
			across.animate({ translate: [`${-WIDTH}px 0`, '0 0'] }, { ...timing, easing: 'linear' }),
			up.animate({ translate: [`0 ${UNIT}px`, '0 0'] }, { ...timing, easing })
		];
	}

	// Played once as the figure comes into view, then on demand.
	$effect(() => {
		if (!stage) return;
		const observer = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				observer.disconnect();
				play();
			},
			{ threshold: 0.8 }
		);
		observer.observe(stage);
		return () => observer.disconnect();
	});
</script>

<div bind:this={stage} class="flex flex-col gap-x-6 gap-y-8 p-5 pb-4 sm:flex-row sm:items-end">
	<!-- The curve: time runs to the right, the move runs up, and the dashed rule is its mark. -->
	<div class="w-fit shrink-0" aria-hidden="true">
		<div
			class="border-line relative border-b border-l"
			style:width="{WIDTH}px"
			style:height="{HEIGHT}px"
		>
			<span
				class="border-line-strong absolute inset-x-0 border-t border-dashed"
				style:top="{HEIGHT - UNIT}px"
			></span>
			<svg
				viewBox="0 0 {WIDTH} {HEIGHT}"
				width={WIDTH}
				height={HEIGHT}
				fill="none"
				class="text-primary absolute inset-0 overflow-visible"
			>
				<path d={curve} stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" />
			</svg>
			<span bind:this={across} class="absolute top-0" style:left="{WIDTH}px">
				<span bind:this={up} class="absolute left-0" style:top="{HEIGHT - UNIT}px">
					<span
						class="bg-primary absolute size-2 -translate-1/2 rounded-full shadow-[0_0_0_2px_var(--surface)]"
					></span>
				</span>
			</span>
		</div>
		<p class="text-caption text-ink-subtle mt-2 flex justify-between font-mono tabular-nums">
			<span>0</span><span>{SPRING_MS} ms</span>
		</p>
	</div>

	<!-- The move: the block lands with its edge on the dashed mark. -->
	<div class="min-w-0 flex-1" aria-hidden="true">
		<div bind:this={track} class="border-line relative h-12 border-b sm:h-[120px]">
			<!-- Where it sets out from, and the mark it lands on. -->
			<span
				class="border-line-strong absolute bottom-0 left-0 size-9 rounded-lg border border-dashed"
			></span>
			<span class="border-line-strong absolute inset-y-0 right-5 border-l border-dashed"></span>
			<span
				bind:this={block}
				class="bg-primary shadow-primary-rest absolute right-5 bottom-0 size-9 rounded-lg"
			></span>
		</div>
		<p class="text-caption text-ink-subtle mt-2 font-mono">--ease-spring</p>
	</div>
</div>

<!-- The box of the button ends on the edge the track ends on. -->
<div class="flex h-11 items-center justify-between gap-3 px-5">
	<Switch.Root size="sm" label="Four times slower" bind:checked={slow} />
	<Button.Root variant="ghost" icon={RotateCcw} onclick={play}>Replay</Button.Root>
</div>

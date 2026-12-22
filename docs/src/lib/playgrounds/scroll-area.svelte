<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'orientation',
			options: ['vertical', 'horizontal', 'both'],
			default: 'vertical'
		},
		{ type: 'boolean', name: 'fade', default: true }
	];
</script>

<script lang="ts">
	import * as ScrollArea from '@registry/ui/scroll-area';
	import { type ScrollAreaOrientation } from '@registry/ui/scroll-area';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const notes = Array.from(
		{ length: 24 },
		(_, i) => `Note ${i + 1}: follow-up after the transfer.`
	);
	const days = Array.from({ length: 14 }, (_, i) => `Day ${i + 1}`);

	// Each orientation gets content that overflows on its own axis: a list down, a row across, a
	// grid both ways. The data is printed with it, so the code runs as it is pasted.
	const data: Record<string, string> = {
		vertical:
			'\n\n\tconst notes = Array.from({ length: 24 }, (_, i) => `Note ${i + 1}: follow-up after the transfer.`);',
		horizontal: '\n\n\tconst days = Array.from({ length: 14 }, (_, i) => `Day ${i + 1}`);',
		both: ''
	};
	const content: Record<string, string> = {
		vertical: `<ul class="flex flex-col gap-1.5">
		{#each notes as note (note)}<li>{note}</li>{/each}
	</ul>`,
		horizontal: `<div class="flex w-max gap-2">
		{#each days as day (day)}
			<span class="bg-hover text-ink rounded-md px-2 py-1">{day}</span>
		{/each}
	</div>`,
		both: `<div class="grid w-max grid-cols-8 gap-x-6 gap-y-1.5 tabular-nums">
		{#each { length: 160 }, i (i)}<span>{(i * 37) % 100} mg</span>{/each}
	</div>`
	};
	const heights: Record<string, string> = { vertical: 'h-48', horizontal: '', both: 'h-48' };

	function code(values: Values) {
		const orientation = values.orientation as string;
		const height = heights[orientation] ? `${heights[orientation]} ` : '';
		// The panel starts with the fade on, the component without it: written by hand.
		const fade = values.fade ? ' fade' : '';
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as ScrollArea from '$lib/components/ui/scroll-area';${data[orientation]}
</${'script'}>

<ScrollArea.Root
	label="Visit notes"${props(values, controls, ['fade'])}${fade}
	class="${height}text-body text-ink-muted"
	contentClass="p-3"
>
	${content[orientation]}
</ScrollArea.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{@const orientation = values.orientation as ScrollAreaOrientation}
		<div class="bg-surface w-72 rounded-xl shadow-sm">
			<ScrollArea.Root
				label="Visit notes"
				{orientation}
				fade={values.fade as boolean}
				class="{heights[orientation]} text-body text-ink-muted"
				contentClass="p-3"
			>
				{#if orientation === 'vertical'}
					<ul class="flex flex-col gap-1.5">
						{#each notes as note (note)}<li>{note}</li>{/each}
					</ul>
				{:else if orientation === 'horizontal'}
					<div class="flex w-max gap-2">
						{#each days as day (day)}
							<span class="bg-hover text-ink rounded-md px-2 py-1">{day}</span>
						{/each}
					</div>
				{:else}
					<div class="grid w-max grid-cols-8 gap-x-6 gap-y-1.5 tabular-nums">
						{#each { length: 160 }, i (i)}<span>{(i * 37) % 100} mg</span>{/each}
					</div>
				{/if}
			</ScrollArea.Root>
		</div>
	{/snippet}
</Playground>

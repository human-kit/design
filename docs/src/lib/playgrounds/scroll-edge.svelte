<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	export const covers: string[] = [];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['blur', 'fade'], default: 'blur' },
		{ type: 'choice', name: 'size', options: ['auto', '2rem', '4rem', '6rem'], default: 'auto' },
		{
			type: 'choice',
			name: 'blur',
			title: 'Blur amount',
			options: ['4', '8', '16'],
			default: '8',
			when: (values) => values.variant === 'blur'
		},
		{ type: 'choice', name: 'wash', options: ['canvas', 'surface', 'overlay'], default: 'surface' },
		{ type: 'choice', name: 'show', options: ['scroll', 'always'], default: 'scroll' },
		// A title held by the top edge: unset, `size` then follows its box.
		{ type: 'boolean', name: 'title', default: false }
	];
</script>

<script lang="ts">
	import * as ScrollArea from '@registry/ui/scroll-area';
	import * as ScrollEdge from '@registry/ui/scroll-edge';
	import { type ScrollEdgeVariant, type ScrollEdgeWash } from '@registry/ui/scroll-edge';
	import Playground from '$lib/playground/playground.svelte';
	import type { Values } from '$lib/playground/types';

	const patients = [
		'Martina Giménez',
		'Joaquín Ferreyra',
		'Lucía Benítez',
		'Tomás Acosta',
		'Valentina Sosa',
		'Santiago Molina',
		'Camila Herrera',
		'Mateo Ríos'
	];
	const visits = Array.from({ length: 24 }, (_, i) => ({
		time: `${8 + Math.floor(i / 3)}:${['00', '20', '40'][i % 3]}`,
		name: patients[i % patients.length]
	}));

	// The card takes the surface the wash is told it stands on.
	const surfaces: Record<string, string> = {
		canvas: 'bg-canvas',
		surface: 'bg-surface',
		overlay: 'bg-overlay'
	};

	function code(values: Values) {
		const variant = values.variant === 'fade' ? ' variant="fade"' : '';
		const size = values.size === 'auto' ? '' : ` size="${values.size}"`;
		const blur = variant || values.blur === '8' ? '' : ` blur={${values.blur}}`;
		const wash = values.wash === 'canvas' ? '' : ` wash="${values.wash}"`;
		const show = values.show === 'always' ? ' show="always"' : '';
		const edge = `${variant}${size}${blur}${wash}${show}`;
		const top = values.title
			? `<ScrollEdge.Root class="px-4 py-3"${edge}>
			<p class="font-semibold">Visits</p>
		</ScrollEdge.Root>`
			: `<ScrollEdge.Root${edge} />`;
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as ScrollArea from '$lib/components/ui/scroll-area';
	import * as ScrollEdge from '$lib/components/ui/scroll-edge';
</${'script'}>

<div class="${surfaces[values.wash as string]} w-72 rounded-xl shadow-sm">
	<ScrollArea.Root label="Visits" class="h-72">
		${top}
		<ul class="px-4 py-2">
			{#each visits as visit (visit.time)}
				<li class="flex gap-3 py-1.5">{visit.time} {visit.name}</li>
			{/each}
		</ul>
		<ScrollEdge.Root side="bottom"${edge} />
	</ScrollArea.Root>
</div>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values)}
		{@const edge = {
			variant: values.variant as ScrollEdgeVariant,
			size: values.size === 'auto' ? undefined : (values.size as string),
			blur: Number(values.blur),
			wash: values.wash as ScrollEdgeWash,
			show: values.show as 'scroll' | 'always'
		}}
		<div class="w-72 rounded-xl shadow-sm {surfaces[edge.wash]}">
			<ScrollArea.Root label="Visits" class="h-72">
				<!-- Two tags, not an `if` inside one: an edge with no children takes no room. -->
				{#if values.title}
					<ScrollEdge.Root class="px-4 py-3" {...edge}>
						<p class="text-body text-ink font-semibold">Visits</p>
					</ScrollEdge.Root>
				{:else}
					<ScrollEdge.Root {...edge} />
				{/if}
				<ul class="text-body text-ink px-4 py-2">
					{#each visits as visit (visit.time)}
						<li class="flex gap-3 py-1.5">
							<span class="text-ink-muted w-10 shrink-0 tabular-nums">{visit.time}</span>
							{visit.name}
						</li>
					{/each}
				</ul>
				<ScrollEdge.Root side="bottom" {...edge} />
			</ScrollArea.Root>
		</div>
	{/snippet}
</Playground>

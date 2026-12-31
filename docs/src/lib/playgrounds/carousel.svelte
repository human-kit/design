<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** It stands in for no demo: each one shows a layout of its own. */
	export const covers: string[] = [];

	const controls: Control[] = [
		{
			type: 'choice',
			name: 'orientation',
			options: ['horizontal', 'vertical'],
			default: 'horizontal'
		},
		{ type: 'choice', name: 'slidesPerView', options: ['1', '2', '3'], default: '1' },
		{ type: 'boolean', name: 'loop', default: false },
		{ type: 'boolean', name: 'edgeFade', default: false },
		{ type: 'boolean', name: 'thumbnails', default: false }
	];
</script>

<script lang="ts">
	import * as Carousel from '@registry/ui/carousel';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	const days = ['Mon 3', 'Tue 4', 'Wed 5', 'Thu 6', 'Fri 7', 'Mon 10'];
	const card =
		'grid size-full place-items-center rounded-[var(--panel-radius,0.75rem)] bg-surface text-heading shadow-control';

	function code(values: Values) {
		const vertical = values.orientation === 'vertical';
		const perView =
			values.slidesPerView === '1' ? '' : ` slidesPerView={${values.slidesPerView as string}}`;
		const root = props(values, controls, ['slidesPerView', 'thumbnails']);
		const triggers = values.thumbnails
			? `	<Carousel.SlideTriggers thumbnails>
		{#snippet children({ index })}
			<Carousel.SlideTrigger {index}><img src={days[index].thumbnail} alt="" /></Carousel.SlideTrigger>
		{/snippet}
	</Carousel.SlideTriggers>`
			: '	<Carousel.SlideTriggers />';
		return `<script lang="ts">
	import * as Carousel from '$lib/components/ui/carousel';
</${'script'}>

<Carousel.Root aria-label="Days"${perView}${root}>
	<Carousel.Viewport${vertical ? ' class="h-40"' : ''}>
		{#each days as day (day.id)}
			<Carousel.Item>{day.label}</Carousel.Item>
		{/each}
	</Carousel.Viewport>
	<Carousel.Previous />
	<Carousel.Next />
${triggers}
</Carousel.Root>`;
	}
</script>

<Playground {controls} {code}>
	{#snippet preview(values: Values)}
		<!-- A new axis or count is a new carousel, so it starts from the first slide. -->
		{#key `${values.orientation as string} ${values.slidesPerView as string} ${values.loop as boolean}`}
			<Carousel.Root
				class="max-w-sm"
				aria-label="Days"
				orientation={values.orientation as 'horizontal' | 'vertical'}
				slidesPerView={Number(values.slidesPerView)}
				loop={Boolean(values.loop)}
				edgeFade={Boolean(values.edgeFade)}
				count={days.length}
			>
				<Carousel.Viewport class={values.orientation === 'vertical' ? 'h-40' : undefined}>
					{#each days as day (day)}
						<Carousel.Item>
							<div class={[card, 'min-h-32']}>{day}</div>
						</Carousel.Item>
					{/each}
				</Carousel.Viewport>
				<Carousel.Previous />
				<Carousel.Next />
				{#if values.thumbnails}
					<Carousel.SlideTriggers thumbnails>
						{#snippet children({ index })}
							<Carousel.SlideTrigger {index}>
								<span class="bg-surface-sunken text-meta grid h-10 w-14 place-items-center">
									{days[index]}
								</span>
							</Carousel.SlideTrigger>
						{/snippet}
					</Carousel.SlideTriggers>
				{:else}
					<Carousel.SlideTriggers />
				{/if}
			</Carousel.Root>
		{/key}
	{/snippet}
</Playground>

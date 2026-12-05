<script lang="ts" module>
	import type { Control } from '$lib/playground/types';

	/** The demos this playground stands in for: the page does not show them again. */
	export const covers = ['basic'];

	const controls: Control[] = [
		{ type: 'choice', name: 'variant', options: ['ghost', 'outline', 'filled'], default: 'ghost' }
	];
</script>

<script lang="ts">
	import * as Timeline from '@registry/ui/timeline';
	import type { BadgeTone } from '@registry/ui/badge';
	import FilePenLine from '@lucide/svelte/icons/file-pen-line';
	import Playground from '$lib/playground/playground.svelte';
	import { props, type Values } from '$lib/playground/types';

	type Entry = {
		title: string;
		time: string;
		datetime: string;
		tone?: BadgeTone;
		text?: string;
		/** Draws an icon tile in place of the dot. */
		icon?: boolean;
	};

	// One event carries an icon among the dots, so the tile is seen on each box.
	const events: Entry[] = [
		{
			title: 'Embryo transfer',
			time: '26 Nov, 9:30',
			datetime: '2026-11-26T09:30',
			tone: 'green',
			text: 'One blastocyst, day 5, grade 4AA.'
		},
		{
			title: 'Thawing',
			time: '26 Nov, 7:45',
			datetime: '2026-11-26T07:45',
			tone: 'blue',
			text: 'Survived the thaw, fully re-expanded.'
		},
		{
			title: 'Consent signed',
			time: '20 Nov',
			datetime: '2026-11-20',
			icon: true
		}
	];

	function code(values: Values) {
		const items = events
			.map((e) => {
				const mark = e.icon ? ' icon={signed}' : e.tone ? ` tone="${e.tone}"` : '';
				const open = `\t<Timeline.Item title="${e.title}" time="${e.time}" datetime="${e.datetime}"${mark}`;
				return e.text ? `${open}>\n\t\t${e.text}\n\t</Timeline.Item>` : `${open} />`;
			})
			.join('\n');
		// A closing script tag in this string would end this block, thus it is split.
		return `<script lang="ts">
	import * as Timeline from '$lib/components/ui/timeline';
	import FilePenLine from '@lucide/svelte/icons/file-pen-line';
</${'script'}>

{#snippet signed()}<FilePenLine />{/snippet}

<Timeline.Root${props(values, controls)}>
${items}
</Timeline.Root>`;
	}
</script>

{#snippet signed()}<FilePenLine />{/snippet}

<Playground {controls} {code}>
	{#snippet preview(values)}
		<Timeline.Root variant={values.variant as Timeline.TimelineVariant} class="w-full max-w-md">
			{#each events as event (event.title)}
				{@const item = {
					title: event.title,
					time: event.time,
					datetime: event.datetime,
					tone: event.tone,
					icon: event.icon ? signed : undefined
				}}
				<!-- Any children draw the description's box, so an item without one gets none. -->
				{#if event.text}
					<Timeline.Item {...item}>{event.text}</Timeline.Item>
				{:else}
					<Timeline.Item {...item} />
				{/if}
			{/each}
		</Timeline.Root>
	{/snippet}
</Playground>

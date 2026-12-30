<script lang="ts">
	import * as Carousel from '@registry/ui/carousel';

	const places = ['Bariloche', 'Iguazú', 'Salta', 'Ushuaia'] as const;
	const clinics = ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'La Plata', 'Salta'];

	// Drawn scenes standing in for photos, so the demo needs no files.
	type Place = (typeof places)[number];
	const skies = {
		Bariloche: ['#4f8fd0', '#cfe6f7'],
		Iguazú: ['#6fb6d6', '#e3f4ee'],
		Salta: ['#e8875a', '#fbe2b4'],
		Ushuaia: ['#2b2f66', '#f0a58f']
	};
	const uid = $props.id();
</script>

{#snippet landscape(place: Place, key: string)}
	{@const id = `${uid}-${key}-${place}`}
	<svg
		viewBox="0 0 320 200"
		class="block w-full"
		preserveAspectRatio="xMidYMid slice"
		aria-hidden="true"
	>
		<defs>
			<linearGradient {id} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color={skies[place][0]} />
				<stop offset="0.7" stop-color={skies[place][1]} />
			</linearGradient>
		</defs>
		<rect width="320" height="200" fill="url(#{id})" />

		{#if place === 'Bariloche'}
			<!-- A lake under snowy peaks, with pines on the near shore. -->
			<circle cx="262" cy="36" r="14" fill="#fff6d5" />
			<path d="M0 130L48 62l30 36 46-70 52 74 34-44 44 58 30-30 36 44Z" fill="#7189a8" />
			<path
				d="M48 62l15 18-9-3-8 7-9-4ZM124 28l24 35-13-6-9 10-10-9-13 8ZM210 58l17 22-11-4-8 7-9-6Z"
				fill="#fff"
			/>
			<path d="M0 132c50-22 90-4 130-8s90-26 190 0v12H0Z" fill="#35596b" />
			<rect y="130" width="320" height="70" fill="#3f7fae" />
			<path
				d="M20 146h60M120 158h90M60 172h52M200 144h70M230 170h60"
				stroke="#bfe0f2"
				stroke-width="2"
				stroke-linecap="round"
				opacity="0.7"
			/>
			<path d="M0 200v-36c30-6 70 8 96 36ZM320 200v-30c-34-4-66 8-90 30Z" fill="#1f3a33" />
			<path
				d="M14 172l9-34 9 34ZM34 180l11-44 11 44ZM58 186l8-28 8 28ZM272 184l10-38 10 38ZM296 178l8-30 8 30Z"
				fill="#1f3a33"
			/>
		{:else if place === 'Iguazú'}
			<!-- Falls over a cliff in the forest, with mist and a rainbow. -->
			<path
				d="M150 118a110 110 0 0 1 170-60"
				fill="none"
				stroke="#f7c66a"
				stroke-width="4"
				opacity="0.7"
			/>
			<path
				d="M145 118a116 116 0 0 1 175-68"
				fill="none"
				stroke="#ef8f86"
				stroke-width="4"
				opacity="0.6"
			/>
			<path
				d="M0 86c20-22 44-8 58-18s34-12 50 2 40-4 56 6 30 2 46-4 42 6 58 0 34-10 52 4v40H0Z"
				fill="#3c7d5a"
			/>
			<path d="M0 96h320v72H0Z" fill="#5b5346" />
			<path
				d="M26 96h40l6 74H20ZM88 100h72l8 72H84ZM190 96h26l4 74h-34ZM244 100h48l8 70h-62Z"
				fill="#eef8fb"
			/>
			<path
				d="M38 100v60M54 104v52M102 106v58M122 104v62M144 108v54M204 102v60M258 106v56M278 104v60"
				stroke="#a9d3e0"
				stroke-width="2"
				stroke-linecap="round"
			/>
			<path d="M0 164c30-16 54 6 80-2s40-10 70 0 50-12 78-2 54-12 92 0v40H0Z" fill="#dff1f4" />
			<path
				d="M0 200v-30c26-20 52-6 66 4s40 6 52 26ZM320 200v-38c-24-18-46-4-62 8s-46 8-58 30Z"
				fill="#1f5a3c"
			/>
			<path
				d="M22 176c-6-20-20-22-22-22 12-8 24 0 26 8 0-14 12-22 24-18-14 4-20 16-20 32ZM292 170c-4-22-18-28-24-28 14-6 26 2 28 10 2-12 12-18 24-16-14 6-20 18-20 34Z"
				fill="#14432c"
			/>
		{:else if place === 'Salta'}
			<!-- A dry quebrada: hills in bands of colour, cardones in front. -->
			<circle cx="72" cy="52" r="20" fill="#fff0c2" />
			<path d="M0 126L58 74l44 30 62-58 66 62 34-24 56 46v70H0Z" fill="#b4574a" />
			<path d="M164 46l31 29-22-6-17 9-19-9ZM58 74l20 14-16-3-12 8-9-6Z" fill="#d98a5b" />
			<path d="M0 142c40-30 70-28 110-6s70 6 100-14 70-16 110 14v64H0Z" fill="#8f3f46" />
			<path
				d="M0 150c40-28 70-24 110-2s70 6 100-14 70-14 110 16"
				fill="none"
				stroke="#e6a15c"
				stroke-width="5"
			/>
			<path d="M0 170c60-22 100 6 160-2s100-22 160-6v38H0Z" fill="#d9a066" />
			<g fill="none" stroke="#2f5d43" stroke-linecap="round">
				<path d="M250 184v-66" stroke-width="11" />
				<path d="M250 156h-16v-20M250 146h17v-24" stroke-width="7" />
				<path d="M46 188v-40" stroke-width="8" />
				<path d="M46 170H34v-14" stroke-width="5" />
			</g>
		{:else}
			<!-- The lighthouse on its rock in the Beagle channel, at dusk. -->
			<g fill="#fff"
				><circle cx="40" cy="24" r="1.2" /><circle cx="96" cy="42" r="1" /><circle
					cx="170"
					cy="18"
					r="1.3"
				/><circle cx="286" cy="34" r="1" /><circle cx="232" cy="14" r="1" /></g
			>
			<path d="M0 132L36 88l26 24 40-46 38 50 30-24 44 40 36-52 34 40 36-28v40Z" fill="#4a4a7c" />
			<path
				d="M102 66l19 25-10-4-8 7-8-7-9 5ZM250 80l17 20-9-3-8 5-8-5-6 3ZM36 88l13 12-8-1-6 5-7-4Z"
				fill="#e9e4f4"
			/>
			<rect y="130" width="320" height="70" fill="#2e3f66" />
			<path
				d="M14 146h54M96 164h40M250 150h56M180 184h70M30 182h46"
				stroke="#e59a93"
				stroke-width="2"
				stroke-linecap="round"
				opacity="0.6"
			/>
			<path d="M150 178c14-22 30-20 44-26s36-8 50 2 26 14 30 24Z" fill="#1c1f33" />
			<path d="M204 152l4-58h14l4 58Z" fill="#f4efe8" />
			<path d="M206.6 114h16.8l1 15h-18.8Z" fill="#c4423b" />
			<rect x="207" y="84" width="16" height="11" rx="2" fill="#ffd97a" />
			<path d="M204 85l11-10 11 10Z" fill="#c4423b" />
			<path d="M207 89L120 74v32Z" fill="#ffd97a" opacity="0.25" />
		{/if}
	</svg>
	<span class="sr-only">{place}</span>
{/snippet}

<div class="text-body text-ink flex w-full max-w-md flex-col gap-5 text-left">
	<Carousel.Root aria-label="Places" effect="parallax" loop count={places.length}>
		<Carousel.Viewport>
			{#each places as place (place)}
				<Carousel.Item
					><div data-carousel-media>{@render landscape(place, 'parallax')}</div></Carousel.Item
				>
			{/each}
		</Carousel.Viewport>
		<Carousel.Previous />
		<Carousel.Next />
		<Carousel.SlideTriggers />
	</Carousel.Root>
	<Carousel.Root
		aria-label="Nearby clinics"
		effect="depth"
		class="[--carousel-slides-per-view:1.3]"
	>
		<Carousel.Viewport>
			{#each clinics as clinic (clinic)}
				<Carousel.Item
					><div class="bg-surface shadow-control rounded-[var(--panel-radius,0.75rem)] p-4">
						{clinic}
					</div></Carousel.Item
				>
			{/each}
		</Carousel.Viewport>
		<Carousel.SlideTriggers />
	</Carousel.Root>
	<Carousel.Root aria-label="Gallery">
		<Carousel.Viewport>
			{#each places as place (place)}
				<Carousel.Item
					><div class="overflow-hidden rounded-[var(--panel-radius,0.75rem)]">
						{@render landscape(place, 'gallery')}
					</div></Carousel.Item
				>
			{/each}
		</Carousel.Viewport>
		<Carousel.SlideTriggers thumbnails>
			{#snippet children({ index })}
				<Carousel.SlideTrigger {index}
					><div class="w-16">
						{@render landscape(places[index], 'thumb')}
					</div></Carousel.SlideTrigger
				>
			{/snippet}
		</Carousel.SlideTriggers>
	</Carousel.Root>
	<Carousel.Root aria-label="Today" loop count={3}>
		<Carousel.Autoplay />
		<Carousel.Viewport>
			{#each ['Martina Sosa confirmed Thursday', 'Lab results for Julieta Paz are in', 'Camila Ríos asked for a new time'] as notice (notice)}
				<Carousel.Item
					><div
						class="bg-surface shadow-control grid h-28 place-items-center rounded-[var(--panel-radius,0.75rem)] px-10 text-center"
					>
						{notice}
					</div></Carousel.Item
				>
			{/each}
		</Carousel.Viewport>
		<Carousel.SlideTriggers />
	</Carousel.Root>
</div>

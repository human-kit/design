import { rx, sv } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Next slide' },
		result: { mutation: '[data-bench]' }
	},
	hk: {
		imports: [ns('Carousel', 'carousel')],
		script: `const cities = ['Buenos Aires', 'Córdoba', 'Rosario'];`,
		markup: `<Carousel.Root class="max-w-sm" aria-label="Cities">
	<Carousel.Viewport>
		{#each cities as city (city)}
			<Carousel.Item>
				<div class="bg-surface grid h-32 place-items-center rounded-xl">{city} {tick}</div>
			</Carousel.Item>
		{/each}
	</Carousel.Viewport>
	<Carousel.Previous />
	<Carousel.Next />
	<Carousel.SlideTriggers />
</Carousel.Root>`
	},
	'shadcn-svelte': {
		imports: [sv('Carousel', 'carousel')],
		script: `const cities = ['Buenos Aires', 'Córdoba', 'Rosario'];`,
		markup: `<Carousel.Root class="mx-12 max-w-sm">
	<Carousel.Content>
		{#each cities as city (city)}
			<Carousel.Item><div class="grid h-32 place-items-center rounded-xl border">{city} {tick}</div></Carousel.Item>
		{/each}
	</Carousel.Content>
	<Carousel.Previous />
	<Carousel.Next />
</Carousel.Root>`
	},
	'shadcn-react': {
		imports: [rx('Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious', 'carousel')],
		module: `const cities = ['Buenos Aires', 'Córdoba', 'Rosario'];`,
		markup: `<Carousel className="mx-12 max-w-sm">
	<CarouselContent>
		{cities.map((city) => (
			<CarouselItem key={city}><div className="grid h-32 place-items-center rounded-xl border">{city} {tick}</div></CarouselItem>
		))}
	</CarouselContent>
	<CarouselPrevious />
	<CarouselNext />
</Carousel>`
	},
	mui: { na: 'MUI ships no carousel.' }
};

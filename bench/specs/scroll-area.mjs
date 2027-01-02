import { rx, svn } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 20,
	interaction: {
		type: 'scroll',
		target: { css: '[data-bench-probe="scroll-item"]' },
		by: { x: 0, y: 200 },
		result: { scrolled: '[data-bench-probe="scroll-item"]' }
	},
	hk: {
		imports: [ns('ScrollArea', 'scroll-area')],
		data: ['makeLabels'],
		script: `const patients = makeLabels('Patient', 60);`,
		markup: `<ScrollArea.Root label="Patients of the day {tick}" class="bg-surface h-56 w-64 rounded-xl">
	<ul>
		{#each patients as name (name)}
			<li class="border-line border-b px-3 py-2" data-bench-probe="scroll-item">{name}</li>
		{/each}
	</ul>
</ScrollArea.Root>`
	},
	'shadcn-svelte': {
		imports: [svn('ScrollArea', 'scroll-area')],
		data: ['makeLabels'],
		script: `const patients = makeLabels('Patient', 60);`,
		markup: `<ScrollArea class="h-56 w-64 rounded-xl border">
	<ul>
		{#each patients as name (name)}
			<li class="border-b px-3 py-2" data-bench-probe="scroll-item">{name}</li>
		{/each}
	</ul>
</ScrollArea>`
	},
	'shadcn-react': {
		imports: [rx('ScrollArea', 'scroll-area')],
		data: ['makeLabels'],
		module: `const patients = makeLabels('Patient', 60);`,
		markup: `<ScrollArea className="h-56 w-64 rounded-xl border">
	<ul>
		{patients.map((name) => (
			<li key={name} className="border-b px-3 py-2" data-bench-probe="scroll-item">{name}</li>
		))}
	</ul>
</ScrollArea>`
	},
	mui: { na: 'MUI ships no scroll area.' }
};

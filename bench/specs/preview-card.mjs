import { rx, sv } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	copies: 100,
	interaction: {
		type: 'hover',
		target: { role: 'link', name: 'Dr. Lucía Fernández' },
		exact: false,
		result: { visible: '[data-bench-probe="preview"]' },
		delayMs: 600
	},
	hk: {
		imports: [ns('PreviewCard', 'preview-card')],
		markup: `<p>The transfer was done by
	<PreviewCard.Root>
		<PreviewCard.Trigger href="#lucia">Dr. Lucía Fernández {tick}</PreviewCard.Trigger>
		<PreviewCard.Content>
			<p data-bench-probe="preview">Gynaecologist in Rosario. Next free slot: Thursday 8:30.</p>
		</PreviewCard.Content>
	</PreviewCard.Root>
	a little after nine.</p>`
	},
	'shadcn-svelte': {
		imports: [sv('HoverCard', 'hover-card')],
		markup: `<p>The transfer was done by
	<HoverCard.Root>
		<HoverCard.Trigger href="#lucia">Dr. Lucía Fernández {tick}</HoverCard.Trigger>
		<HoverCard.Content>
			<p data-bench-probe="preview">Gynaecologist in Rosario. Next free slot: Thursday 8:30.</p>
		</HoverCard.Content>
	</HoverCard.Root>
	a little after nine.</p>`,
		interaction: { type: 'hover', target: { css: 'a[href="#lucia"]' }, result: { visible: '[data-bench-probe="preview"]' }, delayMs: 700 }
	},
	'shadcn-react': {
		imports: [rx('HoverCard, HoverCardContent, HoverCardTrigger', 'hover-card')],
		markup: `<p>The transfer was done by
	<HoverCard>
		<HoverCardTrigger href="#lucia">Dr. Lucía Fernández {tick}</HoverCardTrigger>
		<HoverCardContent>
			<p data-bench-probe="preview">Gynaecologist in Rosario. Next free slot: Thursday 8:30.</p>
		</HoverCardContent>
	</HoverCard>
	a little after nine.</p>`,
		interaction: { type: 'hover', target: { role: 'link', name: 'Dr. Lucía Fernández' }, exact: false, result: { visible: '[data-bench-probe="preview"]' }, delayMs: 700 }
	},
	mui: { na: 'MUI ships no hover card.' }
};

import { docOf } from '$lib/content';
import { demoNamesOf } from '$lib/demos';
import { placeOf } from '$lib/nav';
import { playgroundOf } from '$lib/playgrounds';
import { components } from '$lib/registry';
import type { SearchRecord } from '$lib/shell/search';

export const prerender = true;

const clean = (text: string) => text.replace(/`/g, '').replace(/\s+/g, ' ').trim();
const titleize = (name: string) => name.charAt(0).toUpperCase() + name.slice(1);

const GUIDES: SearchRecord[] = [
	{
		id: 'guide:installation',
		kind: 'guide',
		title: 'Installation',
		href: '/docs/installation',
		body: 'Set up human-kit design in a SvelteKit project. Svelte 5.31.0 Tailwind CSS v4 CLI init add components human-kit.json cn() theme clsx tailwind-merge tw-animate-css'
	},
	{
		id: 'section:installation:run-init',
		kind: 'section',
		parent: 'Installation',
		title: 'Run init',
		href: '/docs/installation#run-init',
		body: 'init human-kit.json cn() src/lib/utils.ts src/app.css src/human-kit-theme.css @import --css theme clsx tailwind-merge tw-animate-css'
	},
	{
		id: 'section:installation:font',
		kind: 'section',
		parent: 'Installation',
		title: 'Another typeface',
		href: '/docs/installation#font',
		body: 'font typeface Geist --no-font --font human-kit-font.css --font-sans @fontsource'
	},
	{
		id: 'section:installation:add-components',
		kind: 'section',
		parent: 'Installation',
		title: 'Add components',
		href: '/docs/installation#add-components',
		body: 'add button dialog select copies files human-kit-lock.json CLI'
	},
	{
		id: 'section:installation:updates-and-local-edits',
		kind: 'section',
		parent: 'Installation',
		title: 'Updates and local edits',
		href: '/docs/installation#updates-and-local-edits',
		body: 'update --overwrite --force local edits shared files control.ts lock hash git diff'
	},
	{
		id: 'section:installation:use-them',
		kind: 'section',
		parent: 'Installation',
		title: 'Use them',
		href: '/docs/installation#use-them',
		body: 'import Button Dialog Svelte usage example'
	},
	{
		id: 'section:installation:configuration',
		kind: 'section',
		parent: 'Installation',
		title: 'Configuration',
		href: '/docs/installation#configuration',
		body: 'human-kit.json aliases $lib components ui utils import paths'
	},
	{
		id: 'guide:theming',
		kind: 'guide',
		title: 'Theming',
		href: '/docs/theming',
		body: 'Change the colors, the radius and the dark theme. Semantic tokens CSS variables Tailwind CSS utility WCAG contrast reduced motion'
	},
	{
		id: 'section:theming:tokens',
		kind: 'section',
		parent: 'Theming',
		title: 'Tokens',
		href: '/docs/theming#tokens',
		body: 'CSS variable Tailwind utility --primary canvas surface surface-muted overlay hover selected ink ink-muted ink-subtle line line-strong primary danger success warning info tone gray blue cyan teal green amber orange red pink violet ring'
	},
	{
		id: 'section:theming:change-a-token',
		kind: 'section',
		parent: 'Theming',
		title: 'Change a token',
		href: '/docs/theming#change-a-token',
		body: 'override CSS custom property light theme dark theme'
	},
	{
		id: 'section:theming:dark-theme',
		kind: 'section',
		parent: 'Theming',
		title: 'Dark theme',
		href: '/docs/theming#dark-theme',
		body: 'dark class html element dark mode semantic tokens'
	},
	{
		id: 'section:theming:contrast',
		kind: 'section',
		parent: 'Theming',
		title: 'Contrast',
		href: '/docs/theming#contrast',
		body: 'WCAG 2.2 4.5:1 3:1 focus ring accessibility light dark'
	},
	{
		id: 'section:theming:reduced-motion',
		kind: 'section',
		parent: 'Theming',
		title: 'Reduced motion',
		href: '/docs/theming#reduced-motion',
		body: 'prefers-reduced-motion overlays open close animation'
	},
	{
		id: 'guide:touch',
		kind: 'guide',
		title: 'Touch',
		href: '/docs/touch',
		body: 'The components stay compact under a mouse and grow for a finger on a phone or a tablet. Touch density mobile 44px tap target pointer coarse data-density'
	},
	{
		id: 'section:touch:detection',
		kind: 'section',
		parent: 'Touch',
		title: 'Detection',
		href: '/docs/touch#detection',
		body: 'pointer coarse media query phone tablet touch laptop primary pointer width'
	},
	{
		id: 'section:touch:adaptive-overlays',
		kind: 'section',
		parent: 'Touch',
		title: 'Adaptive overlays',
		href: '/docs/touch#adaptive-overlays',
		body: 'presentation auto sheet popover action sheet bottom sheet phone menu select dialog alertdialog phoneQuery isPhone'
	},
	{
		id: 'section:touch:data-density',
		kind: 'section',
		parent: 'Touch',
		title: 'Force a density',
		href: '/docs/touch#data-density',
		body: 'data-density compact touch html attribute override nested'
	},
	{
		id: 'section:touch:scale',
		kind: 'section',
		parent: 'Touch',
		title: 'The scale',
		href: '/docs/touch#scale',
		body: 'heights 36px 32px 28px row button field 16px font pin input calendar accordion pagination table'
	},
	{
		id: 'section:touch:variables',
		kind: 'section',
		parent: 'Touch',
		title: 'Variables',
		href: '/docs/touch#variables',
		body: '--row-height --control-height --control-height-sm --control-height-lg --section-height --nav-height --day-size --tap-target CSS variables'
	},
	{
		id: 'section:touch:hit-areas',
		kind: 'section',
		parent: 'Touch',
		title: 'Hit areas',
		href: '/docs/touch#hit-areas',
		body: 'checkbox radio switch slider thumb icon button 44px target labelled row tap'
	},
	{
		id: 'section:touch:hover',
		kind: 'section',
		parent: 'Touch',
		title: 'Hover',
		href: '/docs/touch#hover',
		body: 'hover hover media query hovered variant data-hovered sticky tap highlight touch-action manipulation double tap'
	},
	{
		id: 'section:touch:tooltips',
		kind: 'section',
		parent: 'Touch',
		title: 'Tooltips',
		href: '/docs/touch#tooltips',
		body: 'long press essential information aria-label'
	},
	{
		id: 'section:touch:safe-areas',
		kind: 'section',
		parent: 'Touch',
		title: 'Safe areas',
		href: '/docs/touch#safe-areas',
		body: 'env safe-area-inset viewport-fit cover notch home bar drawer toast dvh'
	},
	{
		id: 'section:touch:virtualized-lists',
		kind: 'section',
		parent: 'Touch',
		title: 'Virtualized lists',
		href: '/docs/touch#virtualized-lists',
		body: 'rowHeight virtualizer densityHeight onMount'
	},
	{
		id: 'section:touch:your-parts',
		kind: 'section',
		parent: 'Touch',
		title: 'In your own parts',
		href: '/docs/touch#your-parts',
		body: 'density lib touch variant hit-area utility hovered variant'
	},
	{
		id: 'guide:labels',
		kind: 'guide',
		title: 'Labels',
		href: '/docs/labels',
		body: 'Set the words the components say on their own, once for the whole app. provideLabels useLabels i18n translation language Spanish español locale closeLabel emptyText'
	},
	{
		id: 'section:labels:set-them-once',
		kind: 'section',
		parent: 'Labels',
		title: 'Set them once',
		href: '/docs/labels#set-them-once',
		body: 'provideLabels root layout context SSR server request'
	},
	{
		id: 'section:labels:every-label',
		kind: 'section',
		parent: 'Labels',
		title: 'Every label',
		href: '/docs/labels#every-label',
		body: 'keys defaults English close dismiss noResults loading previousMonth'
	}
];

function shortPartName(part: string, componentTitle: string): string {
	const dot = part.indexOf('.');
	if (dot === -1) return part;
	const prefix = part.slice(0, dot).toLowerCase();
	const compactTitle = componentTitle.replace(/\s+/g, '').toLowerCase();
	return prefix === compactTitle ? part.slice(dot + 1) : part;
}

export const GET = async () => {
	const records: SearchRecord[] = [...GUIDES];

	for (const entry of components) {
		const href = `/docs/components/${entry.name}`;
		const place = placeOf(href);
		const [doc, playground] = await Promise.all([docOf(entry.name), playgroundOf(entry.name)]);

		const allDemoNames = demoNamesOf(entry.name);
		const visibleDemos = playground
			? allDemoNames.filter((name) => !playground.covers.includes(name))
			: allDemoNames;
		const rest = playground ? visibleDemos : visibleDemos.slice(1);
		const order = Object.keys(doc.examples ?? {});
		const rank = (name: string) => (order.includes(name) ? order.indexOf(name) : order.length);
		const examples = [...rest].sort((a, b) => rank(a) - rank(b));

		records.push({
			id: `component:${entry.name}`,
			kind: 'component',
			title: entry.title,
			href,
			body: clean([entry.name, place?.group.label ?? '', entry.description].join(' '))
		});

		records.push({
			id: `section:${entry.name}:installation`,
			kind: 'section',
			parent: entry.title,
			title: 'Installation',
			href: `${href}#installation`,
			body: `add ${entry.name} cli src/lib/components/ui/${entry.name}`
		});

		if (doc.usage) {
			records.push({
				id: `section:${entry.name}:usage`,
				kind: 'section',
				parent: entry.title,
				title: 'Usage',
				href: `${href}#usage`,
				body: `${entry.name} import example`
			});
		}

		for (const demoName of examples) {
			const about = doc.examples?.[demoName];
			records.push({
				id: `section:${entry.name}:example:${demoName}`,
				kind: 'section',
				parent: entry.title,
				title: about?.title ?? titleize(demoName),
				href: `${href}#${demoName}`,
				body: clean([demoName, about?.description ?? ''].join(' '))
			});
		}

		if (doc.guidelines?.length) {
			records.push({
				id: `section:${entry.name}:guidelines`,
				kind: 'section',
				parent: entry.title,
				title: 'Guidelines',
				href: `${href}#guidelines`,
				body: clean(doc.guidelines.join(' '))
			});
		}

		if (doc.accessibility?.length) {
			records.push({
				id: `section:${entry.name}:accessibility`,
				kind: 'section',
				parent: entry.title,
				title: 'Accessibility',
				href: `${href}#accessibility`,
				body: clean(doc.accessibility.join(' '))
			});
		}

		if (doc.keyboard?.length) {
			records.push({
				id: `section:${entry.name}:keyboard`,
				kind: 'section',
				parent: entry.title,
				title: 'Keyboard',
				href: `${href}#keyboard`,
				body: clean(doc.keyboard.map((row) => `${row.keys} ${row.description}`).join(' '))
			});
		}

		if (doc.api?.length) {
			records.push({
				id: `section:${entry.name}:api`,
				kind: 'section',
				parent: entry.title,
				title: 'API reference',
				href: `${href}#api`,
				body: clean(doc.api.map((part) => part.part).join(' '))
			});

			for (const part of doc.api) {
				const partHash =
					doc.api.length > 1 ? `api-${part.part.toLowerCase().replace('.', '-')}` : 'api';
				records.push({
					id: `api:${entry.name}:${part.part}`,
					kind: 'api',
					parent: entry.title,
					title: shortPartName(part.part, entry.title),
					href: `${href}#${partHash}`,
					body: clean(
						[
							part.part,
							part.note ?? '',
							...part.props.map((prop) => `${prop.name} ${prop.type} ${prop.description}`)
						].join(' ')
					)
				});
			}
		}
	}

	return new Response(JSON.stringify(records), {
		headers: { 'Content-Type': 'application/json; charset=utf-8' }
	});
};

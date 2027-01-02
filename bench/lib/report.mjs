#!/usr/bin/env node
/**
 * Turns a results JSON into Markdown tables.
 *
 *   node lib/report.mjs results/run.json > results/run.md
 *
 * Timings print as `best · median ±spread`, where the spread is how much slower the worst run
 * was than the best. A comparison whose delta is smaller than the larger of the two spreads is printed as
 * inconclusive, never as a win.
 */

import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { COMPONENTS, STRESS } from '../scripts/generate.mjs';

const APPS = ['hk-design', 'shadcn-svelte', 'shadcn-react', 'mui'];
const NAMES = {
	'hk-design': 'hk design',
	'shadcn-svelte': 'shadcn-svelte',
	'shadcn-react': 'shadcn/ui',
	mui: 'MUI'
};

// A library without the component has no page for it.
const kb = (bytes) => (bytes == null ? 'n/a' : (bytes / 1024).toFixed(1));
const num = (value) => value.toFixed(value < 10 ? 1 : 0);
// Best run, then the median, then the spread of the runs.
const ms = (stat) => (stat ? `${num(stat.best)} · ${num(stat.median)} ±${Math.round(stat.spread * 100)}%` : 'n/a');
const msMedian = (stat) => (stat ? `${stat.median.toFixed(stat.median < 10 ? 1 : 0)}` : 'n/a');

function table(header, rows) {
	const lines = [`| ${header.join(' | ')} |`, `| ${header.map((_, index) => (index === 0 ? '---' : '---:')).join(' | ')} |`];
	for (const row of rows) lines.push(`| ${row.join(' | ')} |`);
	return lines.join('\n');
}

/**
 * One library against another on one metric, lower is better. The rule the Markdown verdict and
 * the HTML tables share. Deterministic metrics (bytes, counts) have no spread; a gap under 3% is
 * a tie. A timing gap inside the larger spread of the two (at least 5%) is inconclusive.
 *
 * Returns { outcome: 'win' | 'loss' | 'tie' | 'inconclusive', factor, noise, lean } from the
 * first library's side, or null when either value is missing. `lean` is how the medians lean on
 * an inconclusive result: above 1 the first is faster.
 */
export function compare(a, b, { deterministic = false, floor = 0 } = {}) {
	if (a == null || b == null) return null;
	// Below the floor a value is noise (one frame for a timing, 50 ms for TBT): both are raised
	// to it, so 1 ms against 0 ms is a tie and not a 100x gap.
	const value = (stat, key) => Math.max(typeof stat === 'number' ? stat : stat[key], floor);
	const aValue = value(a, 'best');
	const bValue = value(b, 'best');
	const ratio = (x, y) => (x < y ? y / Math.max(x, 0.01) : x / Math.max(y, 0.01));
	const factor = ratio(aValue, bValue);
	if (aValue === bValue) return { outcome: 'tie', factor: 1, noise: 0, lean: 1 };
	const delta = (aValue - bValue) / (Math.min(aValue, bValue) || 1);
	const noise = deterministic ? 0.03 : Math.max(a.spread ?? 0, b.spread ?? 0, 0.05);
	if (Math.abs(delta) < noise) {
		if (deterministic) return { outcome: 'tie', factor, noise, lean: 1 };
		const aMedian = value(a, 'median');
		const bMedian = value(b, 'median');
		return { outcome: 'inconclusive', factor, noise, lean: bMedian / Math.max(aMedian, 0.01) };
	}
	return { outcome: aValue < bValue ? 'win' : 'loss', factor, noise, lean: 1 };
}

/** hk against one other library, as the Markdown verdict prints it. */
export function verdict(hk, other, options) {
	const result = compare(hk, other, options);
	if (!result) return 'n/a';
	if (result.outcome === 'tie') return 'tie';
	if (result.outcome === 'inconclusive') {
		const lean = result.lean >= 1 ? result.lean : 1 / result.lean;
		const side = lean < 1.1 ? '' : `, median ${lean.toFixed(1)}x ${result.lean >= 1 ? 'faster' : 'slower'}`;
		return `inconclusive (±${Math.round(result.noise * 100)}%${side})`;
	}
	const shown = result.factor.toFixed(result.factor < 1.1 ? 2 : 1);
	return result.outcome === 'win' ? `**win** ${shown}x` : `loss ${shown}x`;
}

function weightSection(report) {
	const out = [];
	const weight = report.weight;
	if (!weight) return out;
	const apps = APPS.filter((app) => weight[app]);

	out.push('### Baseline page (framework + theme, no component)\n');
	out.push(
		table(
			['library', 'JS gzip', 'JS brotli', 'CSS gzip', 'CSS brotli', 'CSS in HTML (brotli)', 'JS files', 'fonts loaded'],
			apps.map((app) => {
				const page = weight[app].pages['/'];
				return [
					NAMES[app],
					`${kb(page.js.gzip)} kB`,
					`${kb(page.js.brotli)} kB`,
					`${kb(page.css.gzip)} kB`,
					`${kb(page.css.brotli)} kB`,
					`${kb(page.inlineCss.brotli)} kB`,
					page.js.files,
					`${page.fonts.files} (${kb(page.fonts.raw)} kB)`
				];
			})
		)
	);

	out.push('\n### Marginal cost per component (page with only that component minus the baseline, brotli)\n');
	out.push(
		'JS is measured off the network. CSS is the stylesheet of an app holding only that page, built with the app\'s own Tailwind from the files the page imports (see the method); for MUI it is the Emotion CSS the server inlines in the HTML.\n'
	);
	const marginal = (app, route, kind) => {
		const pages = weight[app].pages;
		if (!pages[route]) return null;
		if (kind === 'js') return pages[route].js.brotli - pages['/'].js.brotli;
		if (weight[app].tailwind) return weight[app].tailwind[route].brotli - weight[app].tailwind['/'].brotli;
		return pages[route].inlineCss.brotli - pages['/'].inlineCss.brotli;
	};
	out.push(
		table(
			['component', ...apps.flatMap((app) => [`${NAMES[app]} JS`, `${NAMES[app]} CSS`])],
			COMPONENTS.map((name) => [
				name,
				...apps.flatMap((app) => [
					`${kb(marginal(app, `/c/${name}`, 'js'))}`,
					`${kb(marginal(app, `/c/${name}`, 'css'))}`
				])
			])
		)
	);

	out.push('\n### Kitchen sink (the components every library has, on one page)\n');
	out.push(
		table(
			['library', 'JS gzip', 'JS brotli', 'CSS brotli (network)', 'CSS brotli (this page only)', 'CSS in HTML (brotli)', 'HTML gzip', 'JS + CSS brotli'],
			apps.map((app) => {
				const page = weight[app].pages['/kitchen-sink'];
				const own = weight[app].tailwind?.['/kitchen-sink'];
				const css = own ? own.brotli : page.css.brotli + page.inlineCss.brotli;
				return [
					NAMES[app],
					`${kb(page.js.gzip)} kB`,
					`${kb(page.js.brotli)} kB`,
					`${kb(page.css.brotli)} kB`,
					own ? `${kb(own.brotli)} kB` : 'n/a',
					`${kb(page.inlineCss.brotli)} kB`,
					`${kb(page.html.gzip)} kB`,
					`${kb(page.js.brotli + css)} kB`
				];
			})
		)
	);
	return out;
}

function serverSection(report) {
	const out = [];
	const server = report.server;
	if (!server) return out;
	const apps = APPS.filter((app) => server[app]);
	const routes = Object.keys(server[apps[0]]);
	out.push('### Server render time (ms, best · median of the runs ±spread; each run is the median of 20 requests)\n');
	out.push(table(['route', ...apps.map((app) => NAMES[app])], routes.map((route) => [route, ...apps.map((app) => ms(server[app][route].renderMs))])));
	out.push('\n### SSR HTML size (kB raw / gzip)\n');
	out.push(
		table(
			['route', ...apps.map((app) => NAMES[app])],
			routes.map((route) => [route, ...apps.map((app) => `${kb(server[app][route].html.raw)} / ${kb(server[app][route].html.gzip)}`)])
		)
	);
	return out;
}

function loadSection(report) {
	const out = [];
	const load = report.load;
	if (!load) return out;
	const apps = APPS.filter((app) => load[app]);
	const metrics = [
		['fcp', 'FCP'],
		['lcp', 'LCP'],
		['hydration', 'hydration'],
		['interactive', 'hydrated at'],
		['tbt', 'TBT'],
		['longestTask', 'longest task'],
		['heapMb', 'JS heap (MB)']
	];
	for (const route of Object.keys(load[apps[0]])) {
		out.push(`\n#### ${route}\n`);
		const rows = metrics.map(([key, label]) => [label, ...apps.map((app) => ms(load[app][route][key]))]);
		rows.push(['long tasks', ...apps.map((app) => String(load[app][route].longTaskCount?.best ?? 'n/a'))]);
		rows.push(['DOM elements', ...apps.map((app) => String(load[app][route].domElements))]);
		out.push(table(['metric (ms, best · median ±spread, 4x CPU)', ...apps.map((app) => NAMES[app])], rows));
	}
	return out;
}

function interactSection(report) {
	const out = [];
	const interact = report.interact;
	if (!interact) return out;
	const apps = APPS.filter((app) => interact[app]);
	const ids = Object.keys(interact[apps[0]]);
	out.push('### INP-style latency: input to next paint (Event Timing, ms, best · median ±spread, 4x CPU)\n');
	out.push('Event Timing reports nothing under 16 ms; such runs count as 16.\n');
	out.push(table(['interaction', ...apps.map((app) => NAMES[app])], ids.map((id) => [id, ...apps.map((app) => ms(interact[app][id].inp))])));
	out.push('\n### Input to the first frame showing the result (ms, best · median ±spread, 4x CPU)\n');
	out.push(
		table(
			['interaction', ...apps.map((app) => NAMES[app])],
			ids.map((id) => [
				id,
				...apps.map((app) => {
					const entry = interact[app][id];
					const delay = entry.defaultDelayMs ? ` (delay ${entry.defaultDelayMs})` : '';
					return `${ms(entry.visible)}${delay}`;
				})
			])
		)
	);
	return out;
}

function stressSection(report) {
	const out = [];
	const stress = report.stress;
	if (!stress) return out;
	const apps = APPS.filter((app) => stress[app]);
	const lists = Object.keys(stress[apps[0]].lists);
	out.push('### Long lists: open and scroll (ms, best · median ±spread, 4x CPU)\n');
	const rows = [];
	for (const id of lists) {
		// An extra only one library has (hk's virtualized lists) prints n/a for the others.
		const list = (app) => stress[app].lists[id] ?? {};
		rows.push([`${id} open, INP`, ...apps.map((app) => ms(list(app).openInp))]);
		rows.push([`${id} open, visible`, ...apps.map((app) => ms(list(app).openVisible))]);
		rows.push([`${id} scroll frame p95`, ...apps.map((app) => ms(list(app).scrollP95))]);
		rows.push([`${id} options in DOM`, ...apps.map((app) => String(list(app).optionsInDom ?? 'n/a'))]);
	}
	out.push(table(['scenario', ...apps.map((app) => NAMES[app])], rows));
	out.push('\n### Remount: unmount then mount the stress content in place (ms to next paint, best · median ±spread, 4x CPU)\n');
	const remountRows = [];
	for (const name of STRESS) {
		remountRows.push([`${name} mount`, ...apps.map((app) => ms(stress[app].remount[name].mountFirst))]);
		remountRows.push([`${name} unmount`, ...apps.map((app) => ms(stress[app].remount[name].unmountFirst))]);
	}
	out.push(table(['scenario', ...apps.map((app) => NAMES[app])], remountRows));
	return out;
}

function axeSection(report) {
	const out = [];
	const axe = report.axe;
	if (!axe) return out;
	const apps = APPS.filter((app) => axe[app]);
	const count = (violations) => violations.reduce((sum, violation) => sum + violation.nodes, 0);
	out.push('### axe-core violations with defaults (rules / nodes)\n');
	out.push(
		table(
			['page', ...apps.map((app) => NAMES[app])],
			[
				['kitchen sink', ...apps.map((app) => `${axe[app]['/kitchen-sink'].length} / ${count(axe[app]['/kitchen-sink'])}`)],
				[
					'sum of the component pages it has',
					...apps.map((app) => {
						const pages = COMPONENTS.map((name) => axe[app][`/c/${name}`] ?? []);
						return `${pages.reduce((sum, page) => sum + page.length, 0)} / ${pages.reduce((sum, page) => sum + count(page), 0)}`;
					})
				]
			]
		)
	);
	out.push('\nRules hit on the kitchen sink:\n');
	for (const app of apps) {
		const rules = axe[app]['/kitchen-sink'].map((violation) => `${violation.id} (${violation.impact}, ${violation.nodes})`);
		out.push(`- ${NAMES[app]}: ${rules.length ? rules.join(', ') : 'none'}`);
	}
	return out;
}

function profileSection(report) {
	const out = [];
	const profile = report.profile;
	if (!profile) return out;
	const apps = APPS.filter((app) => profile[app]);
	out.push('### Where the main thread went (self time by package, share of busy time, 4x CPU)\n');
	for (const scenario of Object.keys(profile[apps[0]])) {
		out.push(`\n#### ${scenario}\n`);
		out.push(
			table(
				['library', 'busy ms', 'top packages'],
				apps.map((app) => {
					const entry = profile[app][scenario];
					if (!entry || entry.failed) return [NAMES[app], 'n/a', entry?.failed ?? ''];
					const top = entry.buckets
						.slice(0, 5)
						.map((bucket) => `${bucket.name} ${Math.round(bucket.share * 100)}%`)
						.join(', ');
					return [NAMES[app], entry.busyMs.toFixed(0), top];
				})
			)
		);
	}
	return out;
}

/** Every headline metric, hk design against each other library, as win / loss / tie. */
function verdictSection(report) {
	const out = [];
	const others = APPS.filter((app) => app !== 'hk-design');
	const rows = [];
	const add = (label, read, options) => {
		const hk = read('hk-design');
		if (hk == null) return;
		rows.push([label, ...others.map((app) => verdict(hk, read(app), options))]);
	};
	const weight = report.weight;
	if (weight) {
		const sum = (page) => page.js.brotli + page.css.brotli + page.inlineCss.brotli;
		add('baseline JS + CSS (brotli)', (app) => weight[app] && sum(weight[app].pages['/']), { deterministic: true });
		add('kitchen sink JS + CSS (brotli)', (app) => weight[app] && sum(weight[app].pages['/kitchen-sink']), { deterministic: true });
	}
	const server = report.server;
	if (server) {
		for (const route of Object.keys(server['hk-design'] ?? {})) {
			add(`server render ${route}`, (app) => server[app]?.[route]?.renderMs, { floor: 1 });
		}
	}
	const load = report.load;
	if (load) {
		for (const route of Object.keys(load['hk-design'] ?? {})) {
			add(`FCP ${route}`, (app) => load[app]?.[route]?.fcp, { floor: 16 });
			add(`hydrated at ${route}`, (app) => load[app]?.[route]?.interactive, { floor: 16 });
			add(`TBT ${route}`, (app) => load[app]?.[route]?.tbt, { floor: 50 });
		}
	}
	const interact = report.interact;
	if (interact) {
		for (const id of Object.keys(interact['hk-design'] ?? {})) {
			add(`${id} (input to visible)`, (app) => {
				const entry = interact[app]?.[id];
				if (!entry?.visible) return null;
				// The open delay is each library's own default, not work: compare what is left.
				const delay = entry.defaultDelayMs ?? 0;
				const shift = (value) => Math.max(value - delay, 1);
				return { ...entry.visible, best: shift(entry.visible.best), median: shift(entry.visible.median) };
			}, { floor: 16 });
		}
	}
	const stress = report.stress;
	if (stress) {
		for (const id of Object.keys(stress['hk-design']?.lists ?? {}).filter((id) => !id.endsWith('-virtual'))) {
			add(`${id} open (input to visible)`, (app) => stress[app]?.lists[id]?.openVisible, { floor: 16 });
		}
		for (const name of STRESS) {
			add(`${name} remount`, (app) => stress[app]?.remount[name]?.mountFirst, { floor: 16 });
		}
	}
	if (!rows.length) return out;
	out.push('hk design against each library, lower is better. A gap inside the larger spread of the two (at least 5%) is inconclusive; bytes within 3% tie. Tooltip delays are taken out before comparing.\n');
	out.push(table(['metric', ...others.map((app) => `vs ${NAMES[app]}`)], rows));
	const tally = others.map((_, index) => {
		const cells = rows.map((row) => row[index + 1]);
		const count = (prefix) => cells.filter((cell) => cell.startsWith(prefix)).length;
		return `${count('**win')} wins, ${count('loss')} losses, ${count('tie') + count('inconclusive')} ties or inconclusive`;
	});
	out.push('');
	out.push(table(['tally', ...others.map((app) => `vs ${NAMES[app]}`)], [['', ...tally]]));
	return out;
}

export async function render(file) {
	const report = JSON.parse(await readFile(file, 'utf8'));
	const out = [`# Results: ${report.label}`, '', `${report.createdAt}, ${report.machine.cpus} (${report.machine.cores} threads), ${report.machine.platform}, Node ${report.machine.node}, ${report.machine.browser}. ${report.runs} runs per measurement, CPU throttle ${report.throttle}x.`, ''];
	out.push('## Versions\n');
	for (const [app, packages] of Object.entries(report.versions)) {
		out.push(`- ${NAMES[app]}: ${Object.entries(packages).map(([name, version]) => `${name} ${version}`).join(', ')}`);
	}
	for (const [title, section] of [
		['Weight', weightSection],
		['Server', serverSection],
		['First load', loadSection],
		['Interactions', interactSection],
		['Stress', stressSection],
		['Accessibility', axeSection],
		['CPU profiles', profileSection],
		['Verdict', verdictSection]
	]) {
		const body = section(report);
		if (body.length) out.push(`\n## ${title}\n`, ...body);
	}
	return `${out.join('\n')}\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	process.stdout.write(await render(process.argv[2]));
}

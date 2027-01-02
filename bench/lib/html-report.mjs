#!/usr/bin/env node
/**
 * Colored HTML tables of a results JSON, in the look of the hk ui benchmark tables
 * (hk-videos/benchmarks/charts/scripts/render-html-tables.mjs):
 *
 *   hk-design-vs-best.html   hk design against the best of the other three, per scenario and
 *                            metric. Green: hk wins; amber: inconclusive or tie; red: hk loses.
 *                            Full intensity when one side is 60% faster or more.
 *   side-by-side.html        the value of all four libraries per metric; the winner's cell is
 *                            green, stronger the further ahead of the runner-up, and amber when
 *                            its lead is inside the noise.
 *   weight.html, server.html, first-load.html, interactions.html, stress.html, accessibility.html
 *                            both views for one area.
 *
 * The verdict rule is the Markdown report's (`compare` in report.mjs): a timing gap inside the
 * larger spread of the two runs sets (at least 5%) is inconclusive, bytes and counts within 3% tie.
 *
 *   node lib/html-report.mjs results/2026-12-11.json [--extras results/2026-12-11-hk-virtualizer.json]
 *
 * Files go next to the JSON, prefixed with its label: results/<label>-hk-design-vs-best.html.
 */

import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { COMPONENTS, STRESS } from '../scripts/generate.mjs';
import { compare } from './report.mjs';

const APPS = ['hk-design', 'shadcn-svelte', 'shadcn-react', 'mui'];
const RIVALS = APPS.slice(1);
const NAME = { 'hk-design': 'hk design', 'shadcn-svelte': 'shadcn-svelte', 'shadcn-react': 'shadcn/ui', mui: 'MUI' };

// Colors and CSS copied from the hk ui tables.
const mix = (a, b, t) => Math.round(a + (b - a) * t);
const clamp = (margin) => Math.max(0, Math.min(1, margin / 0.6));
const green = (margin) => {
	const t = clamp(margin);
	return `background:rgb(${[mix(220, 21, t), mix(252, 128, t), mix(231, 61, t)]})${t > 0.45 ? ';color:#fff' : ''}`;
};
const red = (margin) => {
	const t = clamp(margin);
	return `background:rgb(${[mix(254, 185, t), mix(226, 28, t), mix(226, 28, t)]})${t > 0.45 ? ';color:#fff' : ''}`;
};
const TIE_BG = 'background:rgb(254,243,199)';
const CSS = `body{font:13px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1f2328;margin:0;padding:8px}h2{font-size:17px;margin:26px 0 4px}h3{font-size:15px;margin:22px 0 4px}p.s{color:#6b7280;margin:0 0 8px;font-size:12px}p.w{background:#fff7ed;border:1px solid #fed7aa;color:#7c2d12;padding:6px 8px;border-radius:4px;font-size:12px;max-width:980px}table{border-collapse:collapse;margin-bottom:6px}td,th{border:1px solid #e5e7eb;padding:4px 8px;white-space:nowrap;text-align:right}th{background:#f6f7f9;font-weight:600}td:first-child,th:first-child{text-align:left}th.hk{font-weight:800}.g{color:#9ca3af}.lg{display:flex;align-items:center;gap:8px;font-size:12px;color:#4b5563;margin:4px 0 10px}.bar{width:180px;height:12px;border-radius:3px;background:linear-gradient(90deg,rgb(220,252,231),rgb(21,128,61))}td[style*="#fff"] .g{color:#f1f5f9}`;

// A gap of factor f means the faster side takes 1/f of the time: its margin is 1 - 1/f.
const marginOf = (factor) => 1 - 1 / factor;
const kb = (bytes) => (bytes == null ? null : bytes / 1024);
const fmtNum = (value) =>
	value == null || Number.isNaN(value)
		? '–'
		: Math.abs(value) >= 100
			? value.toFixed(0)
			: Math.abs(value) >= 10
				? value.toFixed(1)
				: value.toFixed(value === Math.round(value) ? 0 : 2);
const fmt = (metric, stat) => {
	if (stat == null) return '–';
	if (typeof stat === 'number') return metric.int ? String(Math.round(stat)) : fmtNum(stat);
	return `${fmtNum(stat.best)} <span class="g">· ${fmtNum(stat.median)} ±${Math.round(stat.spread * 100)}%</span>`;
};
const best = (stat) => (typeof stat === 'number' ? stat : stat.best);
const factorText = (factor) => `${factor.toFixed(factor < 1.1 ? 2 : 1)}x`;

// ---------------------------------------------------------------------------------------------
// Metrics, by area. Each reads one value (a number, or a { best, median, spread } summary) for
// an app and a row; `deterministic` metrics have no runs; `floor` is the value below which a
// timing is noise.

function areas(report, extras) {
	const weight = report.weight;
	const ownCss = (app, route) => {
		const tailwind = weight[app].tailwind;
		const page = weight[app].pages[route];
		return tailwind ? tailwind[route].brotli : page.css.brotli + page.inlineCss.brotli;
	};
	const marginal = (app, route, kind) => {
		if (!pages(app, route)) return null;
		if (kind === 'js') return pages(app, route).js.brotli - pages(app, '/').js.brotli;
		if (weight[app].tailwind) return weight[app].tailwind[route].brotli - weight[app].tailwind['/'].brotli;
		return pages(app, route).inlineCss.brotli - pages(app, '/').inlineCss.brotli;
	};
	// A library left out of the run, or without the component, has no page.
	const pages = (app, route) => weight[app]?.pages[route] ?? null;
	const weightRows = [
		{ id: 'baseline page', route: '/', whole: true },
		{ id: 'kitchen sink', route: '/kitchen-sink', whole: true },
		...COMPONENTS.map((name) => ({ id: `${name} (marginal)`, route: `/c/${name}`, whole: false }))
	];
	const routes = (data) => Object.keys(data?.['hk-design'] ?? {});
	const interactions = Object.keys(report.interact?.['hk-design'] ?? {});
	const lists = Object.keys(report.stress?.['hk-design']?.lists ?? {}).filter((id) => !id.endsWith('-virtual'));
	const delayFree = (entry) => {
		if (!entry?.visible) return null;
		// The open delay is each library's own default, not work: compare what is left.
		const delay = entry.defaultDelayMs ?? 0;
		const shift = (value) => Math.max(value - delay, 1);
		return { ...entry.visible, best: shift(entry.visible.best), median: shift(entry.visible.median) };
	};
	const axeNodes = (violations) => violations.reduce((sum, violation) => sum + violation.nodes, 0);

	return [
		{
			key: 'weight',
			title: 'Weight',
			note: 'Brotli, kB. Whole pages are JS off the network plus the CSS of that page alone (Tailwind compiled from the files the page imports; for MUI, its font CSS plus the Emotion CSS inlined in the HTML). Marginal rows are a page with only that component minus the baseline page.',
			when: weight,
			tables: [
				{
					label: 'page',
					rows: weightRows.map((row) => row.id),
					metrics: [
						{ title: 'JS', unit: 'kB brotli', deterministic: true, get: (app, id) => { const row = weightRows.find((r) => r.id === id); return kb(row.whole ? pages(app, row.route)?.js.brotli : marginal(app, row.route, 'js')); } },
						{ title: 'CSS', unit: 'kB brotli', deterministic: true, get: (app, id) => { const row = weightRows.find((r) => r.id === id); return kb(row.whole ? pages(app, row.route) && ownCss(app, row.route) : marginal(app, row.route, 'css')); } },
						{ title: 'JS + CSS', unit: 'kB brotli', deterministic: true, get: (app, id) => { const row = weightRows.find((r) => r.id === id); return kb(row.whole ? pages(app, row.route) && pages(app, row.route).js.brotli + ownCss(app, row.route) : pages(app, row.route) && marginal(app, row.route, 'js') + marginal(app, row.route, 'css')); } }
					]
				}
			]
		},
		{
			key: 'server',
			title: 'Server',
			note: 'Server render time from the app’s own Server-Timing header (each run is the median of 20 requests), and the SSR HTML size.',
			when: report.server,
			tables: [
				{
					label: 'route',
					rows: routes(report.server),
					metrics: [
						{ title: 'Render', unit: 'ms', floor: 1, get: (app, route) => report.server[app]?.[route]?.renderMs },
						{ title: 'HTML', unit: 'kB gzip', deterministic: true, get: (app, route) => { const html = report.server[app]?.[route]?.html; return html && kb(html.gzip); } }
					]
				}
			]
		},
		{
			key: 'first-load',
			title: 'First load',
			note: 'ms at 4x CPU, fresh context per run. Hydrated at: navigation start to the root’s mount mark. TBT counts long-task time over 50 ms after FCP.',
			when: report.load,
			tables: [
				{
					label: 'page',
					rows: routes(report.load),
					metrics: [
						{ title: 'FCP', unit: 'ms', floor: 16, get: (app, route) => report.load[app]?.[route]?.fcp },
						{ title: 'Hydrated at', unit: 'ms', floor: 16, get: (app, route) => report.load[app]?.[route]?.interactive },
						{ title: 'TBT', unit: 'ms', floor: 50, get: (app, route) => report.load[app]?.[route]?.tbt },
						{ title: 'JS heap', unit: 'MB', floor: 0.1, get: (app, route) => report.load[app]?.[route]?.heapMb },
						{ title: 'DOM elements', unit: 'count', deterministic: true, int: true, get: (app, route) => report.load[app]?.[route]?.domElements }
					]
				}
			]
		},
		{
			key: 'interactions',
			title: 'Interactions',
			note: 'ms at 4x CPU. Input to visible: from the input to the first frame that shows the result, with each library’s default tooltip delay taken out (hk 600 ms, MUI 100 ms, shadcn 0). INP-style: Event Timing duration, input to next paint (16 when under the 16 ms threshold).',
			when: report.interact,
			tables: [
				{
					label: 'interaction',
					rows: interactions,
					metrics: [
						{ title: 'Input to visible', unit: 'ms', floor: 16, get: (app, id) => delayFree(report.interact[app]?.[id]) },
						{ title: 'INP-style', unit: 'ms', floor: 16, get: (app, id) => report.interact[app]?.[id]?.inp }
					]
				}
			]
		},
		{
			key: 'stress',
			title: 'Stress',
			note: 'ms at 4x CPU. Every list puts all its options in the DOM. Scroll: 40 px a frame for 90 frames, p95 frame time. Remount: unmount then mount the stress content in place, to the next paint.',
			when: report.stress,
			tables: [
				{
					label: 'list',
					rows: lists,
					metrics: [
						{ title: 'Open (input to visible)', unit: 'ms', floor: 16, get: (app, id) => report.stress[app]?.lists[id]?.openVisible },
						{ title: 'Scroll frame p95', unit: 'ms', floor: 16.7, get: (app, id) => report.stress[app]?.lists[id]?.scrollP95 }
					]
				},
				{
					label: 'stress page',
					rows: STRESS,
					metrics: [
						{ title: 'Mount', unit: 'ms', floor: 16, get: (app, name) => report.stress[app]?.remount[name]?.mountFirst },
						{ title: 'Unmount', unit: 'ms', floor: 16, get: (app, name) => report.stress[app]?.remount[name]?.unmountFirst }
					]
				}
			],
			extras: extras?.stress?.['hk-design']?.lists
		},
		{
			key: 'accessibility',
			title: 'Accessibility',
			note: 'axe-core violations with the default rules: nodes affected (rules hit).',
			when: report.axe,
			tables: [
				{
					label: 'pages',
					rows: ['kitchen sink', 'component pages'],
					metrics: [
						{ title: 'axe nodes', unit: 'count', deterministic: true, int: true, get: (app, id) => { const axe = report.axe[app]; if (!axe) return null; return id === 'kitchen sink' ? axeNodes(axe['/kitchen-sink']) : COMPONENTS.reduce((sum, name) => sum + axeNodes(axe[`/c/${name}`] ?? []), 0); } },
						{ title: 'axe rules', unit: 'count', deterministic: true, int: true, get: (app, id) => { const axe = report.axe[app]; if (!axe) return null; return id === 'kitchen sink' ? axe['/kitchen-sink'].length : COMPONENTS.reduce((sum, name) => sum + (axe[`/c/${name}`]?.length ?? 0), 0); } }
					]
				}
			]
		}
	].filter((area) => area.when);
}

// ---------------------------------------------------------------------------------------------
// Cells

// How a gap reads: bytes are smaller or larger, counts fewer or more, timings faster or slower.
const wordsOf = (metric) =>
	metric.unit.startsWith('kB') || metric.unit === 'MB' ? ['smaller', 'larger'] : metric.unit === 'count' ? ['fewer', 'more'] : ['faster', 'slower'];

const optionsOf = (metric) => ({ deterministic: metric.deterministic, floor: metric.floor ?? 0 });

/** The best rival on a metric: the lowest best value. */
function bestRival(metric, id) {
	let winner = null;
	for (const app of RIVALS) {
		const value = metric.get(app, id);
		if (value == null) continue;
		if (!winner || best(value) < best(winner.value)) winner = { app, value };
	}
	return winner;
}

function vsCell(metric, id, tally) {
	const hk = metric.get('hk-design', id);
	const rival = bestRival(metric, id);
	if (hk == null || !rival) return '<td class="g">–</td>';
	const result = compare(hk, rival.value, optionsOf(metric));
	const value = `<b>${fmt(metric, hk)}</b>`;
	const vs = `<span class="g">vs ${NAME[rival.app]} ${fmtNum(best(rival.value))}</span>`;
	tally[result.outcome] += 1;
	const [better, worse] = wordsOf(metric);
	if (result.outcome === 'win') return `<td style="${green(marginOf(result.factor))}">${value} ${factorText(result.factor)} ${better} ${vs}</td>`;
	if (result.outcome === 'loss') return `<td style="${red(marginOf(result.factor))}">${value} ${factorText(result.factor)} ${worse} ${vs}</td>`;
	if (result.outcome === 'tie') return `<td style="${TIE_BG}">${value} ${vs} <span class="g">tie</span></td>`;
	const lean = result.lean >= 1 ? result.lean : 1 / result.lean;
	const side = lean < 1.1 ? '' : `, median ${lean.toFixed(1)}x ${result.lean >= 1 ? better : worse}`;
	return `<td style="${TIE_BG}">${value} ${vs} <span class="g">inconclusive ±${Math.round(result.noise * 100)}%${side}</span></td>`;
}

const legendVsBest = `<div class="lg">hk loses by a lot <span class="bar" style="background:linear-gradient(90deg,rgb(185,28,28),rgb(254,226,226))"></span> <span style="display:inline-block;width:28px;height:12px;border-radius:3px;background:rgb(254,243,199)"></span> inconclusive or tie <span class="bar"></span> hk wins by a lot (one side 60% ahead or more at the ends)</div>`;
const legendSide = `<div class="lg">wins by a little <span class="bar"></span> wins by a lot (60% or more) · <span style="display:inline-block;width:28px;height:12px;border-radius:3px;background:rgb(254,243,199)"></span> lowest value, but inside the noise · no background: not the lowest</div>`;

function vsBestArea(area) {
	const tally = { win: 0, loss: 0, tie: 0, inconclusive: 0 };
	let html = `<h2>${area.title}</h2><p class="s">${area.note}</p>`;
	for (const table of area.tables) {
		html += `<table><tr><th>${table.label}</th>${table.metrics.map((metric) => `<th>${metric.title}<br><span class="g">${metric.unit}</span></th>`).join('')}</tr>`;
		for (const id of table.rows) {
			html += `<tr><td><b>${id}</b></td>${table.metrics.map((metric) => vsCell(metric, id, tally)).join('')}</tr>`;
		}
		html += '</table>';
	}
	if (area.extras) html += extrasNote(area.extras);
	return { html, tally };
}

function sideArea(area, wins, { withExtras = true } = {}) {
	let html = `<h2>${area.title}</h2><p class="s">${area.note}</p>`;
	for (const table of area.tables) {
		for (const metric of table.metrics) {
			const key = `${area.title}: ${metric.title}${area.tables.length > 1 ? ` (${table.label})` : ''}`;
			wins[key] = Object.fromEntries(APPS.map((app) => [app, [0, 0]]));
			let body = '';
			for (const id of table.rows) {
				const values = APPS.map((app) => [app, metric.get(app, id)]).filter(([, value]) => value != null);
				if (values.length < 2) continue;
				const sorted = [...values].sort((a, b) => best(a[1]) - best(b[1]));
				const [leader, runner] = sorted;
				const result = compare(leader[1], runner[1], optionsOf(metric));
				const clear = result.outcome === 'win';
				for (const [app] of values) {
					wins[key][app][1] += 1;
					if (clear && app === leader[0]) wins[key][app][0] += 1;
				}
				body += `<tr><td>${id}</td>${APPS.map((app) => {
					const value = metric.get(app, id);
					if (value == null) return '<td class="g">—</td>';
					if (app !== leader[0]) return `<td>${fmt(metric, value)}</td>`;
					if (clear) return `<td style="${green(marginOf(result.factor))}"><b>${fmt(metric, value)}</b></td>`;
					return `<td style="${TIE_BG}"><b>${fmt(metric, value)}</b> <span class="g">${result.outcome === 'tie' ? 'tie' : 'inconclusive'}</span></td>`;
				}).join('')}</tr>`;
			}
			const shape = metric.deterministic ? '' : ' Cells: best <span class="g">· median ±spread</span> of the runs.';
			html += `<h3>${metric.title} <span class="g">(${metric.unit}${area.tables.length > 1 ? `, ${table.label}` : ''})</span></h3><p class="s">Lower is better.${shape}</p><table><tr><th>${table.label}</th>${APPS.map((app) => `<th${app === 'hk-design' ? ' class="hk"' : ''}>${NAME[app]}</th>`).join('')}</tr>${body}</table>`;
		}
	}
	if (withExtras && area.extras) html += extrasNote(area.extras);
	return html;
}

function extrasNote(lists) {
	const rows = Object.entries(lists)
		.filter(([id]) => id.endsWith('-virtual'))
		.map(([id, entry]) => `<tr><td>${id}</td><td>${fmt({}, entry.openVisible)}</td><td>${fmt({}, entry.scrollP95)}</td><td>${entry.optionsInDom}</td></tr>`)
		.join('');
	if (!rows) return '';
	return `<h3>Outside the comparison: hk with its opt-in <code>virtualizer</code></h3><p class="s">The same 5,000-option lists with <code>virtualizer={{ rowHeight: 24 }}</code>, measured in a separate run. No other library here ships a built-in virtualizer.</p><table><tr><th>list</th><th>Open (input to visible)<br><span class="g">ms</span></th><th>Scroll frame p95<br><span class="g">ms</span></th><th>options in DOM</th></tr>${rows}</table>`;
}

function caveat(report) {
	const machine = report.machine;
	return `<p class="w">Run ${report.label} on ${machine.cpus?.trim()}, ${machine.platform}, ${machine.browser}, ${report.runs} runs, ${report.throttle}x CPU throttle. A gap inside the larger spread of the two is marked <b>inconclusive</b>, never a win; the median's lean is shown as a hint only. Byte sizes, DOM counts, axe counts and CPU-profile attribution do not depend on how busy the machine was.</p>`;
}

const page = (title, body) => `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>${CSS}</style></head><body>${body}</body></html>\n`;
const totals = (tally) => `<b>${tally.win} better, ${tally.tie + tally.inconclusive} tie or inconclusive, ${tally.loss} worse</b>`;
const sum = (tallies) => tallies.reduce((all, tally) => ({ win: all.win + tally.win, loss: all.loss + tally.loss, tie: all.tie + tally.tie, inconclusive: all.inconclusive + tally.inconclusive }), { win: 0, loss: 0, tie: 0, inconclusive: 0 });

function summaryTable(wins) {
	let html = `<h2>Summary: in how many rows each library is clearly the best</h2><p class="s">Counted only when its lead over the runner-up is outside the noise. The intensity of the green is the share of rows it wins.</p><table><tr><th>metric</th>${APPS.map((app) => `<th${app === 'hk-design' ? ' class="hk"' : ''}>${NAME[app]}</th>`).join('')}</tr>`;
	for (const [key, row] of Object.entries(wins)) {
		html += `<tr><td>${key}</td>${APPS.map((app) => {
			const [won, played] = row[app];
			if (!played) return '<td class="g">—</td>';
			return `<td style="${won ? green((won / played) * 0.6) : ''}">${won} of ${played}</td>`;
		}).join('')}</tr>`;
	}
	return `${html}</table>`;
}

// ---------------------------------------------------------------------------------------------

const args = process.argv.slice(2);
const file = args.find((arg) => arg.endsWith('.json') && args[args.indexOf(arg) - 1] !== '--extras');
const extrasFile = args.includes('--extras') ? args[args.indexOf('--extras') + 1] : null;
if (!file) {
	console.error('usage: node lib/html-report.mjs results/<label>.json [--extras results/<other>.json]');
	process.exit(1);
}
const report = JSON.parse(await readFile(file, 'utf8'));
const extras = extrasFile ? JSON.parse(await readFile(extrasFile, 'utf8')) : null;
const dir = path.dirname(file);
const prefix = `${report.label}-`;
const written = [];
const out = async (name, html) => {
	const target = path.join(dir, `${prefix}${name}`);
	await writeFile(target, html, 'utf8');
	written.push(target);
};

const list = areas(report, extras);
const vsParts = list.map((area) => ({ area, ...vsBestArea(area) }));
const all = sum(vsParts.map((part) => part.tally));
const rivals = 'Rivals: shadcn-svelte, shadcn/ui (Radix), MUI. Each cell is hk design against the best of the three on that row.';
await out(
	'hk-design-vs-best.html',
	page('hk design vs best rival', `${legendVsBest}${caveat(report)}<p class="s">Totals: ${totals(all)}. ${rivals} Cells: hk best <span class="g">· median ±spread</span>.</p>${vsParts.map((part) => part.html).join('')}`)
);

const sideWins = {};
const sideParts = list.map((area) => ({ area, html: sideArea(area, sideWins) }));
await out(
	'side-by-side.html',
	page('hk design, shadcn-svelte, shadcn/ui and MUI side by side', `${legendSide}${caveat(report)}<p class="s">Value of each library. The green goes on the lowest value of each row when its lead over the runner-up is outside the noise, stronger the further ahead; amber when the lead is inside it. "—" = not measured.</p>${summaryTable(sideWins)}${sideParts.map((part) => part.html).join('')}`)
);

for (const [index, area] of list.entries()) {
	const vs = vsParts[index];
	await out(
		`${area.key}.html`,
		page(`${area.title}: hk design vs shadcn-svelte, shadcn/ui and MUI`, `${caveat(report)}<h2>hk design vs best rival</h2>${legendVsBest}<p class="s">Totals: ${totals(vs.tally)}. ${rivals}</p>${vs.html.replace(/^<h2>[^<]*<\/h2>/, '')}<h2>Side by side</h2>${legendSide}${sideArea(area, {}, { withExtras: false }).replace(/^<h2>[^<]*<\/h2><p class="s">[^<]*<\/p>/, '')}`)
	);
}
for (const target of written) console.log(target);

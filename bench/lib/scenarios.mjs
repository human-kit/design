/**
 * The scenario phases: server render and first load of the stress pages, interactions, long
 * lists, remounts, axe and CPU profiles. The comparison with other libraries runs them all, in
 * the format `report.mjs` and `html-report.mjs` read; an A/B of hk design takes them as rows.
 */

import { createRequire } from 'node:module';
import { STRESS } from '../scripts/generate.mjs';
import { measureAction, newPage, waitHydrated } from './browser.mjs';
import { attribute, fileResolver } from './profile.mjs';
import { pageCss, pageWeight, sizes } from './weight.mjs';

const require = createRequire(import.meta.url);

/** Default hover delay of each library's tooltip, from its source. */
const TOOLTIP_DELAY = { 'hk-design': 600, 'shadcn-svelte': 0, 'shadcn-react': 0, mui: 100 };

/** Whether the app has the page: a component it lacks has none. */
const hasRoute = (server, route) =>
	!route.startsWith('/c/') || server.components.has(route.slice(3));

// ---------------------------------------------------------------------------------------------
// Statistics

/**
 * Best run, median and spread. The spread is how much slower the worst run was than the best:
 * a delta smaller than it cannot be told apart from background load.
 */
export function summarize(values) {
	const sorted = values.filter((value) => Number.isFinite(value)).sort((a, b) => a - b);
	if (!sorted.length) return null;
	const best = sorted[0];
	const worst = sorted[sorted.length - 1];
	const median = sorted[Math.floor(sorted.length / 2)];
	return {
		best: round(best),
		median: round(median),
		worst: round(worst),
		spread: best > 0 ? round((worst - best) / best, 3) : 0,
		samples: sorted.map((value) => round(value))
	};
}

const round = (value, digits = 2) => Number(value.toFixed(digits));

function percentile(values, fraction) {
	if (!values.length) return 0;
	const sorted = [...values].sort((a, b) => a - b);
	return sorted[Math.min(sorted.length - 1, Math.max(0, Math.ceil(fraction * sorted.length) - 1))];
}

// ---------------------------------------------------------------------------------------------
// Phase: weight

async function phaseWeight(browser, servers) {
	const result = {};
	for (const server of servers) {
		process.stdout.write(`  weight ${server.name} `);
		const routes = ['/', ...[...server.components].map((name) => `/c/${name}`), '/kitchen-sink'];
		const pages = {};
		for (const route of routes) {
			pages[route] = await pageWeight(browser, server.baseUrl, route);
			process.stdout.write('.');
		}
		let tailwind = null;
		if (server.tailwind) {
			tailwind = {};
			for (const route of routes) tailwind[route] = await pageCss(server, route);
		}
		result[server.name] = { pages, tailwind };
		console.log('');
	}
	return result;
}

// ---------------------------------------------------------------------------------------------
// Phase: server render

const SERVER_ROUTES = ['/', '/kitchen-sink', '/s/table-100', '/s/buttons-500', '/s/select-5000'];

async function phaseServer(servers, args) {
	const result = {};
	for (const server of servers) {
		process.stdout.write(`  server ${server.name} `);
		const routes = {};
		for (const route of SERVER_ROUTES.filter((route) => hasRoute(server, route))) {
			const url = server.baseUrl + route;
			// Warm the server: the first requests load modules and fill the JIT.
			for (let index = 0; index < 20; index += 1) await (await fetch(url)).text();
			const renders = [];
			const totals = [];
			let html = '';
			for (let run = 0; run < args.runs; run += 1) {
				const runRenders = [];
				const runTotals = [];
				for (let index = 0; index < 20; index += 1) {
					const started = performance.now();
					const response = await fetch(url);
					html = await response.text();
					runTotals.push(performance.now() - started);
					const timing = response.headers.get('server-timing') ?? '';
					const match = timing.match(/dur=([\d.]+)/);
					if (match) runRenders.push(Number(match[1]));
				}
				// A run is the median of its requests; the runs then give best, median and spread.
				renders.push(percentile(runRenders, 0.5));
				totals.push(percentile(runTotals, 0.5));
			}
			const buffer = Buffer.from(html);
			routes[route] = {
				renderMs: summarize(renders),
				requestMs: summarize(totals),
				html: sizes([buffer])
			};
			process.stdout.write('.');
		}
		result[server.name] = routes;
		console.log('');
	}
	return result;
}

// ---------------------------------------------------------------------------------------------
// Phase: first load

const LOAD_ROUTES = ['/', '/kitchen-sink', ...STRESS.map((name) => `/s/${name}`)];

async function loadOnce(browser, url, throttle) {
	const { context, page, cdp, errors } = await newPage(browser, { throttle });
	await page.goto(url, { waitUntil: 'load' });
	// Long tasks of a throttled hydration can land well after `load`; give them time to report.
	await waitHydrated(page, 1500);
	const metrics = await page.evaluate(() => {
		const navigation = performance.getEntriesByType('navigation')[0];
		const mark = (name) => performance.getEntriesByName(name)[0]?.startTime ?? NaN;
		return {
			ttfb: navigation.responseStart,
			domContentLoaded: navigation.domContentLoadedEventEnd,
			load: navigation.loadEventEnd,
			fcp: window.__m.fcp,
			lcp: window.__m.lcp,
			hydrateStart: mark('bench-hydrate-start'),
			hydrated: mark('bench-hydrated'),
			longTasks: window.__m.longTasks,
			domElements: document.getElementsByTagName('*').length
		};
	});
	await cdp.send('HeapProfiler.collectGarbage');
	const { usedSize } = await cdp.send('Runtime.getHeapUsage');
	await context.close();

	// Total blocking time: the part of each long task past 50 ms, counted from first paint on.
	let tbt = 0;
	for (const task of metrics.longTasks) {
		const end = task.start + task.duration;
		if (end <= metrics.fcp) continue;
		const start = Math.max(task.start, metrics.fcp);
		tbt += Math.max(0, end - start - 50);
	}
	return {
		ttfb: metrics.ttfb,
		fcp: metrics.fcp,
		lcp: metrics.lcp,
		hydration: metrics.hydrated - metrics.hydrateStart,
		interactive: metrics.hydrated,
		tbt,
		longTaskCount: metrics.longTasks.length,
		longestTask: Math.max(0, ...metrics.longTasks.map((task) => task.duration)),
		heapMb: usedSize / 1024 / 1024,
		domElements: metrics.domElements,
		errors
	};
}

async function phaseLoad(browser, servers, args) {
	const result = {};
	for (const server of servers) {
		process.stdout.write(`  load ${server.name} `);
		const routes = {};
		for (const route of LOAD_ROUTES) {
			const runs = [];
			const failures = [];
			for (let run = 0; run < args.runs; run += 1) {
				try {
					runs.push(await loadOnce(browser, server.baseUrl + route, args.throttle));
					process.stdout.write('.');
				} catch (error) {
					failures.push(String(error.message ?? error).split('\n')[0]);
					process.stdout.write('x');
				}
			}
			if (!runs.length) {
				routes[route] = { failures };
				continue;
			}
			const pick = (key) => summarize(runs.map((entry) => entry[key]));
			routes[route] = {
				fcp: pick('fcp'),
				lcp: pick('lcp'),
				hydration: pick('hydration'),
				interactive: pick('interactive'),
				tbt: pick('tbt'),
				longTaskCount: pick('longTaskCount'),
				longestTask: pick('longestTask'),
				heapMb: pick('heapMb'),
				domElements: runs[0].domElements,
				failures,
				errors: [...new Set(runs.flatMap((entry) => entry.errors))]
			};
		}
		result[server.name] = routes;
		console.log('');
	}
	return result;
}

// ---------------------------------------------------------------------------------------------
// Phase: interactions

/**
 * Each interaction: where, what to act on, and the probe that says the result is on screen.
 * Targets are found by role and accessible name inside the component's section, so the same
 * description fits every library.
 */
export const INTERACTIONS = [
	{ id: 'open-select', route: '/c/select', role: 'combobox', probe: { visible: '[role="listbox"]' } },
	{ id: 'open-menu', route: '/c/menu', role: 'button', name: 'Actions', exact: false, probe: { visible: '[role="menu"]' } },
	{
		id: 'open-dialog',
		route: '/c/dialog',
		role: 'button',
		name: 'Delete project',
		probe: { visible: '[role="dialog"], [role="alertdialog"]' }
	},
	{
		id: 'open-popover',
		route: '/c/popover',
		role: 'button',
		name: 'Adjust dose',
		exact: false,
		probe: { visible: '[data-bench-probe="popover"]' }
	},
	{
		id: 'open-tooltip',
		route: '/c/tooltip',
		role: 'button',
		name: 'Print',
		// MUI names the button after its tooltip ("Print the prescription").
		exact: false,
		action: 'hover',
		// bits-ui puts no role on the tooltip; shadcn-svelte's data-slot finds it.
		probe: { visible: '[role="tooltip"], [data-slot="tooltip-content"]' }
	},
	{
		id: 'switch-tab',
		route: '/c/tabs',
		role: 'tab',
		name: 'Treatments',
		probe: { visible: '[data-bench-probe="tab-treatments"]' }
	},
	{
		id: 'toggle-checkbox-200',
		route: '/s/checkbox-200',
		role: 'checkbox',
		name: 'Item 100',
		probe: { text: '[data-bench-probe="count"]', not: '0 selected' }
	},
	{ id: 'type-combobox-1000', route: '/s/combobox-1000', type: '42' }
];

/** Opening a long list, then scrolling it. */
export const LIST_STRESS = [
	{ id: 'select-1000', route: '/s/select-1000' },
	{ id: 'select-5000', route: '/s/select-5000' },
	{ id: 'combobox-1000', route: '/s/combobox-1000' },
	{ id: 'combobox-5000', route: '/s/combobox-5000' },
	// hk only, outside the comparison: the opt-in virtualizer on the same lists.
	{ id: 'select-5000-virtual', route: '/x/select-5000-virtual', only: 'hk-design' },
	{ id: 'combobox-5000-virtual', route: '/x/combobox-5000-virtual', only: 'hk-design' }
];

function target(page, spec) {
	const options = spec.name ? { name: spec.name, exact: spec.exact ?? true } : {};
	return page.locator(`[data-bench]`).getByRole(spec.role, options).first();
}

/** The centre of the target, scrolled into view, for raw mouse input. */
async function centerOf(page, spec) {
	const element = target(page, spec);
	await element.waitFor({ state: 'visible' });
	await element.scrollIntoViewIfNeeded();
	const box = await element.boundingBox();
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** Opens the combobox of the page: the input for the kits that open on it, the trigger otherwise. */
async function openCombobox(page) {
	await target(page, { role: 'combobox' }).click();
}

export async function interactOnce(browser, server, spec, throttle, profile) {
	const { context, page, cdp, errors } = await newPage(browser, { throttle });
	await page.goto(server.baseUrl + spec.route, { waitUntil: 'load' });
	await waitHydrated(page, 800);
	// Find the target before anything is timed or profiled: a role query runs Playwright's own
	// accessibility code in the page, which must not land in the measurement.
	const point = spec.type ? null : await centerOf(page, spec);
	if (spec.type) {
		// Open the list first (measured on its own elsewhere), then time each keystroke.
		await openCombobox(page);
		await page.waitForTimeout(600);
	}
	if (profile) {
		await cdp.send('Profiler.enable');
		await cdp.send('Profiler.setSamplingInterval', { interval: 100 });
		await cdp.send('Profiler.start');
	}
	let result;
	if (spec.type) {
		const keys = [];
		for (const key of spec.type) {
			keys.push(
				await measureAction(page, { count: '[role="option"]' }, () => page.keyboard.press(key))
			);
		}
		result = {
			inp: Math.max(...keys.map((key) => key.inp ?? 16)),
			visible: Math.max(...keys.map((key) => key.visible)),
			keys: keys.map(({ final, ...key }) => ({ ...key, finalCount: final }))
		};
	} else {
		// Raw CDP input at the target's centre: no in-page work besides the app's own.
		result = await measureAction(page, spec.probe, () =>
			spec.action === 'hover' ? page.mouse.move(point.x, point.y) : page.mouse.click(point.x, point.y)
		);
	}
	let attribution;
	if (profile) {
		const { profile: raw } = await cdp.send('Profiler.stop');
		attribution = attribute(raw, fileResolver(server.dir, server.framework));
	}
	await context.close();
	return { ...result, errors, attribution };
}

async function phaseInteract(browser, servers, args, filter = () => true) {
	const result = {};
	for (const server of servers) {
		process.stdout.write(`  interact ${server.name} `);
		const scenarios = {};
		for (const spec of INTERACTIONS.filter((spec) => filter(spec) && hasRoute(server, spec.route))) {
			const runs = [];
			for (let run = 0; run < args.runs; run += 1) {
				try {
					runs.push(await interactOnce(browser, server, spec, args.throttle, false));
					process.stdout.write('.');
				} catch (error) {
					runs.push({ failed: String(error.message ?? error).split('\n')[0] });
					process.stdout.write('x');
				}
			}
			const ok = runs.filter((run) => !run.failed);
			scenarios[spec.id] = {
				inp: summarize(ok.map((run) => run.inp ?? 16)),
				inpBelowThreshold: ok.filter((run) => run.inp === null).length,
				visible: summarize(ok.map((run) => run.visible)),
				keys: spec.type ? ok.map((run) => run.keys) : undefined,
				failures: runs.filter((run) => run.failed).map((run) => run.failed),
				errors: [...new Set(ok.flatMap((run) => run.errors))]
			};
			if (spec.id === 'open-tooltip') {
				scenarios[spec.id].defaultDelayMs = TOOLTIP_DELAY[server.library];
			}
		}
		result[server.name] = scenarios;
		console.log('');
	}
	return result;
}

// ---------------------------------------------------------------------------------------------
// Phase: stress

/** Scrolls the open list 40 px a frame and records the frame pacing. */
async function scrollList(page) {
	return page.evaluate(async () => {
		const listbox = document.querySelector('[role="listbox"]');
		if (!listbox) return null;
		const scrollable = (element) => {
			if (!element) return false;
			const style = getComputedStyle(element);
			return (
				element.scrollHeight > element.clientHeight + 1 &&
				/(auto|scroll)/.test(style.overflowY)
			);
		};
		let container = null;
		for (let element = listbox; element && element !== document.body; element = element.parentElement) {
			if (scrollable(element)) {
				container = element;
				break;
			}
		}
		if (!container) container = [...listbox.querySelectorAll('*')].find(scrollable) ?? null;
		if (!container) return null;
		const deltas = [];
		let previous;
		await new Promise((resolve) => {
			let frame = 0;
			const step = (timestamp) => {
				if (previous !== undefined) deltas.push(timestamp - previous);
				previous = timestamp;
				container.scrollTop += 40;
				frame += 1;
				if (frame < 90) requestAnimationFrame(step);
				else resolve();
			};
			requestAnimationFrame(step);
		});
		const sorted = [...deltas].sort((a, b) => a - b);
		const at = (fraction) => sorted[Math.min(sorted.length - 1, Math.ceil(fraction * sorted.length) - 1)];
		return {
			p50: at(0.5),
			p95: at(0.95),
			dropped: deltas.filter((delta) => delta > (1000 / 60) * 1.5).length / deltas.length
		};
	});
}

export async function listOnce(browser, server, spec, throttle) {
	const { context, page, errors } = await newPage(browser, { throttle });
	await page.goto(server.baseUrl + spec.route, { waitUntil: 'load' });
	await waitHydrated(page, 800);
	const point = await centerOf(page, { role: 'combobox' });
	const open = await measureAction(page, { visible: '[role="listbox"]' }, () =>
		page.mouse.click(point.x, point.y)
	);
	await page.waitForTimeout(500);
	const scroll = await scrollList(page);
	const options = await page.evaluate(() => document.querySelectorAll('[role="option"]').length);
	await context.close();
	return { ...open, scroll, options, errors };
}

/** Unmounts and remounts the stress content in place, as navigating away and back does. */
export async function remountOnce(browser, server, route, throttle) {
	const { context, page, errors } = await newPage(browser, { throttle });
	await page.goto(server.baseUrl + route, { waitUntil: 'load' });
	await waitHydrated(page, 800);
	const cycles = await page.evaluate(async () => {
		const out = [];
		for (let cycle = 0; cycle < 2; cycle += 1) {
			const start = performance.now();
			window.__bench.setMounted(false);
			await window.__nextPaint();
			const unmounted = performance.now();
			await new Promise((resolve) => setTimeout(resolve, 300));
			const again = performance.now();
			window.__bench.setMounted(true);
			await window.__nextPaint();
			const mounted = performance.now();
			out.push({ unmount: unmounted - start, mount: mounted - again });
			await new Promise((resolve) => setTimeout(resolve, 300));
		}
		return out;
	});
	await context.close();
	return { first: cycles[0], second: cycles[1], errors };
}

async function phaseStress(browser, servers, args) {
	const result = {};
	for (const server of servers) {
		process.stdout.write(`  stress ${server.name} `);
		const lists = {};
		for (const spec of LIST_STRESS.filter((entry) => (!entry.only || entry.only === server.library) && hasRoute(server, entry.route))) {
			const runs = [];
			for (let run = 0; run < args.runs; run += 1) {
				try {
					runs.push(await listOnce(browser, server, spec, args.throttle));
					process.stdout.write('.');
				} catch (error) {
					runs.push({ failed: String(error.message ?? error).split('\n')[0] });
					process.stdout.write('x');
				}
			}
			const ok = runs.filter((run) => !run.failed);
			const scrolls = ok.map((run) => run.scroll).filter(Boolean);
			lists[spec.id] = {
				openInp: summarize(ok.map((run) => run.inp ?? 16)),
				openVisible: summarize(ok.map((run) => run.visible)),
				scrollP50: summarize(scrolls.map((scroll) => scroll.p50)),
				scrollP95: summarize(scrolls.map((scroll) => scroll.p95)),
				scrollDropped: summarize(scrolls.map((scroll) => scroll.dropped)),
				optionsInDom: ok[0]?.options,
				failures: runs.filter((run) => run.failed).map((run) => run.failed),
				errors: [...new Set(ok.flatMap((run) => run.errors))]
			};
		}
		const remount = {};
		for (const name of STRESS.filter((name) => hasRoute(server, `/s/${name}`))) {
			const runs = [];
			for (let run = 0; run < args.runs; run += 1) {
				runs.push(await remountOnce(browser, server, `/s/${name}`, args.throttle));
				process.stdout.write('.');
			}
			remount[name] = {
				mountFirst: summarize(runs.map((run) => run.first.mount)),
				unmountFirst: summarize(runs.map((run) => run.first.unmount)),
				mountSecond: summarize(runs.map((run) => run.second.mount)),
				unmountSecond: summarize(runs.map((run) => run.second.unmount)),
				errors: [...new Set(runs.flatMap((run) => run.errors))]
			};
		}
		result[server.name] = { lists, remount };
		console.log('');
	}
	return result;
}

// ---------------------------------------------------------------------------------------------
// Phase: axe

async function phaseAxe(browser, servers) {
	const axePath = require.resolve('axe-core/axe.min.js');
	const result = {};
	for (const server of servers) {
		process.stdout.write(`  axe ${server.name} `);
		const pages = {};
		for (const route of ['/kitchen-sink', ...[...server.components].map((name) => `/c/${name}`)]) {
			const { context, page } = await newPage(browser);
			await page.goto(server.baseUrl + route, { waitUntil: 'load' });
			await waitHydrated(page, 300);
			await page.addScriptTag({ path: axePath });
			pages[route] = await page.evaluate(async () => {
				const { violations } = await window.axe.run(document, { resultTypes: ['violations'] });
				return violations.map((violation) => ({
					id: violation.id,
					impact: violation.impact,
					nodes: violation.nodes.length
				}));
			});
			await context.close();
			process.stdout.write('.');
		}
		result[server.name] = pages;
		console.log('');
	}
	return result;
}

// ---------------------------------------------------------------------------------------------
// Phase: profiles

async function profileLoad(browser, server, route, throttle) {
	const { context, page, cdp } = await newPage(browser, { throttle });
	await cdp.send('Profiler.enable');
	await cdp.send('Profiler.setSamplingInterval', { interval: 100 });
	await cdp.send('Profiler.start');
	await page.goto(server.baseUrl + route, { waitUntil: 'load' });
	await waitHydrated(page, 300);
	const { profile } = await cdp.send('Profiler.stop');
	await context.close();
	return attribute(profile, fileResolver(server.dir, server.framework));
}

async function profileRemount(browser, server, route, throttle) {
	const { context, page, cdp } = await newPage(browser, { throttle });
	await page.goto(server.baseUrl + route, { waitUntil: 'load' });
	await waitHydrated(page, 800);
	await page.evaluate(async () => {
		window.__bench.setMounted(false);
		await window.__nextPaint();
	});
	await page.waitForTimeout(300);
	await cdp.send('Profiler.enable');
	await cdp.send('Profiler.setSamplingInterval', { interval: 100 });
	await cdp.send('Profiler.start');
	await page.evaluate(async () => {
		window.__bench.setMounted(true);
		await window.__nextPaint();
	});
	const { profile } = await cdp.send('Profiler.stop');
	await context.close();
	return attribute(profile, fileResolver(server.dir, server.framework));
}

async function phaseProfile(browser, servers, args) {
	const result = {};
	for (const server of servers) {
		process.stdout.write(`  profile ${server.name} `);
		const profiles = {};
		for (const route of ['/kitchen-sink', '/s/table-100', '/s/buttons-500', '/s/select-5000']) {
			profiles[`load ${route}`] = await profileLoad(browser, server, route, args.throttle);
			process.stdout.write('.');
		}
		for (const name of STRESS) {
			profiles[`mount /s/${name}`] = await profileRemount(browser, server, `/s/${name}`, args.throttle);
			process.stdout.write('.');
		}
		for (const spec of INTERACTIONS) {
			try {
				profiles[spec.id] = (await interactOnce(browser, server, spec, args.throttle, true)).attribution;
			} catch (error) {
				profiles[spec.id] = { failed: String(error.message ?? error).split('\n')[0] };
			}
			process.stdout.write('.');
		}
		for (const spec of LIST_STRESS.filter((entry) => !entry.only || entry.only === server.library)) {
			const listSpec = { ...spec, role: 'combobox', probe: { visible: '[role="listbox"]' } };
			try {
				profiles[`open ${spec.id}`] = (
					await interactOnce(browser, server, listSpec, args.throttle, true)
				).attribution;
			} catch (error) {
				profiles[`open ${spec.id}`] = { failed: String(error.message ?? error).split('\n')[0] };
			}
			process.stdout.write('.');
		}
		result[server.name] = profiles;
		console.log('');
	}
	return result;
}

// ---------------------------------------------------------------------------------------------

export const SCENARIO_PHASES = {
	weight: phaseWeight,
	server: phaseServer,
	load: phaseLoad,
	interact: phaseInteract,
	stress: phaseStress,
	axe: phaseAxe,
	profile: phaseProfile
};

const add = (results, subject, metric, stat) => {
	if (stat) results.add(subject, metric, ...stat.samples);
};

/** Runs the scenario phases of an A/B and files what they measure as rows of each target. */
export async function measureScenarios({ browser, servers, phases, runs, throttle }) {
	const args = { runs, throttle };
	// Each scenario lands on every target before the next one starts.
	const onStress = (spec) => spec.route.startsWith('/s/');
	for (const phase of phases) {
		console.log(`› ${phase}`);
		for (const server of servers) {
			const { results } = server;
			const name = server.name;
			if (phase === 'server') {
				for (const [route, data] of Object.entries((await phaseServer([server], args))[name])) {
					if (route.startsWith('/s/')) add(results, `stress/${route.slice(3)}`, 'ssr.render_ms', data.renderMs);
				}
			} else if (phase === 'load') {
				for (const [route, data] of Object.entries((await phaseLoad(browser, [server], args))[name])) {
					const subject = route === '/' ? '_baseline' : route === '/kitchen-sink' ? '_kitchen-sink' : `stress/${route.slice(3)}`;
					add(results, subject, 'load.fcp_ms', data.fcp);
					add(results, subject, 'load.hydration_ms', data.hydration);
					add(results, subject, 'load.tbt_ms', data.tbt);
					add(results, subject, 'load.heap_mb', data.heapMb);
					for (const error of [...(data.errors ?? []), ...(data.failures ?? [])]) results.error(subject, error, 'load');
				}
			} else if (phase === 'interact') {
				for (const [id, data] of Object.entries((await phaseInteract(browser, [server], args, onStress))[name])) {
					add(results, `stress/${id}`, 'cpu.interaction_ms', data.visible);
					add(results, `stress/${id}`, 'cpu.interaction.inp_ms', data.inp);
					for (const error of [...data.errors, ...data.failures]) results.error(`stress/${id}`, error, 'cpu');
				}
			} else if (phase === 'stress') {
				const { lists, remount } = (await phaseStress(browser, [server], args))[name];
				for (const [id, data] of Object.entries(lists)) {
					add(results, `stress/${id}`, 'cpu.open_ms', data.openVisible);
					add(results, `stress/${id}`, 'cpu.scroll_p95_ms', data.scrollP95);
					for (const error of [...data.errors, ...data.failures]) results.error(`stress/${id}`, error, 'cpu');
				}
				for (const [id, data] of Object.entries(remount)) {
					add(results, `stress/${id}`, 'cpu.remount_ms', data.mountSecond);
					add(results, `stress/${id}`, 'cpu.unmount_ms', data.unmountSecond);
					for (const error of data.errors) results.error(`stress/${id}`, error, 'cpu');
				}
			} else if (phase === 'axe') {
				for (const [route, violations] of Object.entries((await phaseAxe(browser, [server]))[name])) {
					const subject = route === '/kitchen-sink' ? '_kitchen-sink' : route.slice(3);
					results.add(subject, 'axe.violations', violations.length);
					results.add(subject, 'axe.nodes', violations.reduce((sum, violation) => sum + violation.nodes, 0));
				}
			}
		}
	}
}

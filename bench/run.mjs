#!/usr/bin/env node
/**
 * Library comparison runner.
 *
 * Serves the four fixture apps from their production builds on 127.0.0.1, in one session, and
 * drives them with Playwright: weight, server render, first load, interactions, stress, axe, and
 * a CPU profile per scenario for attribution.
 *
 * Usage
 *   node run.mjs                         every phase, 5 runs, 4x CPU throttle
 *   node run.mjs --phases load,interact  a subset
 *   node run.mjs --apps hk-design,mui    a subset of the apps
 *   node run.mjs --build                 regenerate the pages and build every app first
 *
 * Options
 *   --label <name>     results/<name>.json and .md (default: run)
 *   --runs <n>         runs per measurement (default: 5)
 *   --throttle <n>     CDP CPU throttling for load, interaction and stress (default: 4)
 *   --phases <a,b>     weight, server, load, interact, stress, axe, profile
 *   --apps <a,b>       hk-design, shadcn-svelte, shadcn-react, mui
 *   --build            run scripts/generate.mjs and build every app before measuring
 *   --headed           show the browser
 *
 * Method, after the hk ui BENCHMARKS.md: production builds only, CDP CPU throttling, the best run
 * as the headline (a busy machine only ever makes a run slower), the spread of the runs beside
 * it, and a difference smaller than the spread called inconclusive rather than a win.
 */

import { spawn, spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { chromium } from 'playwright';
import { COMPONENTS, STRESS } from './scripts/generate.mjs';
import { attribute, fileResolver } from './lib/profile.mjs';
import { buildCss, reachableFiles } from './lib/tailwind-css.mjs';

const BENCH = path.dirname(fileURLToPath(import.meta.url));
const RESULTS = path.join(BENCH, 'results');
const require = createRequire(import.meta.url);

const APPS = {
	'hk-design': { framework: 'svelte', css: 'src/routes/layout.css', tailwind: true },
	'shadcn-svelte': { framework: 'svelte', css: 'src/routes/layout.css', tailwind: true },
	'shadcn-react': { framework: 'react', css: 'src/index.css', tailwind: true },
	mui: { framework: 'react', css: null, tailwind: false }
};
const ALL_PHASES = ['weight', 'server', 'load', 'interact', 'stress', 'axe', 'profile'];
const VIEWPORT = { width: 1280, height: 800 };
/** `npx @human-kit/design@<this> init` and `add` wrote apps/hk-design, from design.human-kit.com/r. */
const HK_DESIGN_CLI = '0.4.2';

/** Default hover delay of each library's tooltip, from its source. */
const TOOLTIP_DELAY = { 'hk-design': 600, 'shadcn-svelte': 0, 'shadcn-react': 0, mui: 100 };

// ---------------------------------------------------------------------------------------------
// Arguments

function parseArgs(argv) {
	const args = {
		label: 'run',
		runs: 5,
		throttle: 4,
		phases: ALL_PHASES,
		apps: Object.keys(APPS),
		build: false,
		headed: false
	};
	for (let index = 0; index < argv.length; index += 1) {
		const next = () => argv[(index += 1)];
		const list = () => next().split(',').map((value) => value.trim()).filter(Boolean);
		switch (argv[index]) {
			case '--label':
				args.label = next();
				break;
			case '--runs':
				args.runs = Number(next());
				break;
			case '--throttle':
				args.throttle = Number(next());
				break;
			case '--phases':
				args.phases = list();
				break;
			case '--apps':
				args.apps = list();
				break;
			case '--build':
				args.build = true;
				break;
			case '--headed':
				args.headed = true;
				break;
			default:
				throw new Error(`Unknown option: ${argv[index]}`);
		}
	}
	return args;
}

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
// Servers

function freePort() {
	return new Promise((resolve, reject) => {
		const server = createServer();
		server.unref();
		server.on('error', reject);
		server.listen(0, '127.0.0.1', () => {
			const { port } = server.address();
			server.close(() => resolve(port));
		});
	});
}

async function waitFor(url, timeoutMs = 60_000) {
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		try {
			const response = await fetch(url);
			if (response.status < 500) return;
		} catch {
			/* not up yet */
		}
		await new Promise((resolve) => setTimeout(resolve, 200));
	}
	throw new Error(`${url} did not start`);
}

export async function startServer(name) {
	const port = await freePort();
	const app = path.join(BENCH, 'apps', name);
	const entry = APPS[name].framework === 'svelte' ? 'build/index.js' : 'server.mjs';
	// Node directly, no shell, so the PID is the server's own and stopping it stops only it.
	const child = spawn(process.execPath, [entry], {
		cwd: app,
		env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), NODE_ENV: 'production' },
		stdio: ['ignore', 'ignore', 'inherit']
	});
	const baseUrl = `http://127.0.0.1:${port}`;
	await waitFor(`${baseUrl}/`);
	return { name, baseUrl, pid: child.pid, child };
}

export function stopServer(server) {
	if (!server?.pid) return;
	if (process.platform === 'win32') {
		spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
	} else {
		process.kill(server.pid, 'SIGTERM');
	}
}

// ---------------------------------------------------------------------------------------------
// In-page instrumentation

/** Installed before any of the page's scripts: the observers every phase reads. */
function instrument() {
	const m = { longTasks: [], lcp: 0, fcp: 0, events: [], inputs: [] };
	window.__m = m;
	const observe = (type, callback, extra = {}) => {
		try {
			new PerformanceObserver((list) => list.getEntries().forEach(callback)).observe({
				type,
				buffered: true,
				...extra
			});
		} catch {
			/* unsupported */
		}
	};
	observe('longtask', (entry) => m.longTasks.push({ start: entry.startTime, duration: entry.duration }));
	observe('largest-contentful-paint', (entry) => (m.lcp = entry.startTime));
	observe('paint', (entry) => {
		if (entry.name === 'first-contentful-paint') m.fcp = entry.startTime;
	});
	observe(
		'event',
		(entry) =>
			m.events.push({
				name: entry.name,
				start: entry.startTime,
				duration: entry.duration,
				interactionId: entry.interactionId
			}),
		{ durationThreshold: 16 }
	);
	for (const type of ['pointerdown', 'pointerover', 'keydown']) {
		addEventListener(type, (event) => m.inputs.push({ type, at: event.timeStamp }), {
			capture: true,
			passive: true
		});
	}

	/**
	 * Polls a condition once per frame and records when the first frame where it held finished
	 * rendering: the frame the change became visible.
	 */
	window.__watch = (probe) => {
		const visible = (element) =>
			element &&
			element.isConnected &&
			element.getClientRects().length > 0 &&
			getComputedStyle(element).visibility !== 'hidden';
		const count = () => document.querySelectorAll('[role="option"]').length;
		const initialCount = probe.optionCountChange ? count() : 0;
		const watch = { startedAt: performance.now(), found: null, initialCount, finalCount: null };
		window.__currentWatch = watch;
		const check = () => {
			if (probe.optionCountChange) {
				const now = count();
				return now !== initialCount ? ((watch.finalCount = now), true) : false;
			}
			const element = document.querySelector(probe.selector);
			if (!visible(element)) return false;
			if (probe.textNot !== undefined) return element.textContent.trim() !== probe.textNot;
			return true;
		};
		const step = () => {
			if (check()) {
				// The frame that shows the change renders after this callback; a message task runs
				// once that rendering is done, so its time is when the frame was ready to present.
				const channel = new MessageChannel();
				channel.port1.onmessage = () => (watch.found = performance.now());
				channel.port2.postMessage(0);
				return;
			}
			requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	};

	/** Resolves once the frame after the current task has been produced. */
	window.__nextPaint = () =>
		new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

async function newPage(browser, { throttle = 1 } = {}) {
	const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
	// Playwright actions wait forever by default; a stuck run must fail, not hang the session.
	// Generous: a 5,000-option list can block a throttled main thread for over a minute.
	context.setDefaultTimeout(180_000);
	const page = await context.newPage();
	await page.addInitScript(instrument);
	const cdp = await context.newCDPSession(page);
	if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
	const errors = [];
	page.on('pageerror', (error) => errors.push(String(error.message ?? error)));
	return { context, page, cdp, errors };
}

async function waitHydrated(page, idleMs = 500) {
	await page.waitForFunction(() => performance.getEntriesByName('bench-hydrated').length > 0, undefined, {
		timeout: 60_000
	});
	await page.waitForTimeout(idleMs);
}

// ---------------------------------------------------------------------------------------------
// Phase: weight

const compressGzip = (buffer) => gzipSync(buffer, { level: 9 }).length;
const compressBrotli = (buffer) =>
	brotliCompressSync(buffer, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length;

function sizes(buffers) {
	let raw = 0;
	let gzip = 0;
	let brotli = 0;
	for (const buffer of buffers) {
		raw += buffer.length;
		gzip += compressGzip(buffer);
		brotli += compressBrotli(buffer);
	}
	return { raw, gzip, brotli, files: buffers.length };
}

/** Every JS and CSS byte a page loads, each file compressed on its own as a server would. */
async function pageWeight(browser, baseUrl, route) {
	const { context, page, errors } = await newPage(browser);
	const scripts = [];
	const styles = [];
	const fonts = [];
	let html = Buffer.alloc(0);
	page.on('response', async (response) => {
		const type = response.request().resourceType();
		if (!['script', 'stylesheet', 'font', 'document'].includes(type)) return;
		try {
			const body = await response.body();
			if (type === 'script') scripts.push(body);
			else if (type === 'stylesheet') styles.push(body);
			else if (type === 'font') fonts.push(body);
			else if (type === 'document') html = body;
		} catch {
			/* redirected or aborted */
		}
	});
	await page.goto(baseUrl + route, { waitUntil: 'load' });
	await waitHydrated(page, 800);
	await context.close();

	const text = html.toString('utf8');
	const inlineStyles = [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) =>
		Buffer.from(match[1])
	);
	const inlineScripts = [...text.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
		.map((match) => Buffer.from(match[1]))
		.filter((buffer) => buffer.length > 0);
	return {
		js: sizes([...scripts, ...inlineScripts]),
		css: sizes(styles),
		inlineCss: sizes(inlineStyles),
		html: sizes([html]),
		fonts: { raw: fonts.reduce((sum, buffer) => sum + buffer.length, 0), files: fonts.length },
		errors
	};
}

/** The page files whose imports decide the Tailwind CSS of a route. */
function pageEntries(name, route) {
	const app = path.join(BENCH, 'apps', name);
	if (APPS[name].framework === 'svelte') {
		const page =
			route === '/'
				? 'src/routes/+page.svelte'
				: `src/routes/${route.slice(1)}/+page.svelte`;
		return [path.join(app, 'src/routes/+layout.svelte'), path.join(app, page)];
	}
	const key = route === '/' ? 'index' : route.slice(1).replace('/', '-');
	return [
		path.join(app, 'src/entry-client.tsx'),
		path.join(app, 'src/bench/root.tsx'),
		path.join(app, `src/pages/${key}.tsx`)
	];
}

async function tailwindWeight(name, routes) {
	const app = path.join(BENCH, 'apps', name);
	const cssFile = path.join(app, APPS[name].css);
	const out = {};
	for (const route of routes) {
		const files = await reachableFiles(app, pageEntries(name, route));
		const css = Buffer.from(await buildCss(app, cssFile, files));
		out[route] = sizes([css]);
	}
	return out;
}

async function phaseWeight(browser, servers, args) {
	const routes = ['/', ...COMPONENTS.map((name) => `/c/${name}`), '/kitchen-sink'];
	const result = {};
	for (const server of servers) {
		process.stdout.write(`  weight ${server.name} `);
		const pages = {};
		for (const route of routes) {
			pages[route] = await pageWeight(browser, server.baseUrl, route);
			process.stdout.write('.');
		}
		const tailwind = APPS[server.name].tailwind ? await tailwindWeight(server.name, routes) : null;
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
		for (const route of SERVER_ROUTES) {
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
	{ id: 'open-select', route: '/c/select', role: 'combobox', probe: { selector: '[role="listbox"]' } },
	{ id: 'open-menu', route: '/c/menu', role: 'button', name: 'Actions', probe: { selector: '[role="menu"]' } },
	{
		id: 'open-dialog',
		route: '/c/dialog',
		role: 'button',
		name: 'Delete project',
		probe: { selector: '[role="dialog"], [role="alertdialog"]' }
	},
	{
		id: 'open-popover',
		route: '/c/popover',
		role: 'button',
		name: 'Adjust dose',
		probe: { selector: '[data-bench-probe="popover"]' }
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
		probe: { selector: '[role="tooltip"], [data-slot="tooltip-content"]' }
	},
	{
		id: 'switch-tab',
		route: '/c/tabs',
		role: 'tab',
		name: 'Treatments',
		probe: { selector: '[data-bench-probe="tab-treatments"]' }
	},
	{
		id: 'toggle-checkbox-200',
		route: '/s/checkbox-200',
		role: 'checkbox',
		name: 'Item 100',
		probe: { selector: '[data-bench-probe="count"]', textNot: '0 selected' }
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

/** The worst event duration of the input, INP style: input to the next paint. */
async function readInp(page, since) {
	return page.evaluate((since) => {
		const entries = window.__m.events.filter((entry) => entry.start >= since - 1);
		const interactive = entries.filter((entry) => entry.interactionId > 0);
		const pool = interactive.length ? interactive : entries;
		return pool.length ? Math.max(...pool.map((entry) => entry.duration)) : null;
	}, since);
}

/**
 * Acts, then returns the INP-style latency and the input-to-visible latency.
 * `inp` is null when no event crossed the 16 ms Event Timing threshold.
 */
async function measureAction(page, probe, act) {
	await page.evaluate((probe) => window.__watch(probe), probe);
	const since = await page.evaluate(() => window.__currentWatch.startedAt);
	await act();
	await page.waitForFunction(() => window.__currentWatch.found !== null, undefined, { timeout: 180_000 });
	await page.waitForTimeout(400);
	const watch = await page.evaluate((since) => {
		const input = window.__m.inputs.find((entry) => entry.at >= since - 1);
		return {
			found: window.__currentWatch.found,
			inputAt: input?.at ?? window.__currentWatch.startedAt,
			finalCount: window.__currentWatch.finalCount
		};
	}, since);
	return {
		inp: await readInp(page, since),
		visible: Math.max(0, watch.found - watch.inputAt),
		finalCount: watch.finalCount
	};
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
				await measureAction(page, { optionCountChange: true }, () => page.keyboard.press(key))
			);
		}
		result = {
			inp: Math.max(...keys.map((key) => key.inp ?? 16)),
			visible: Math.max(...keys.map((key) => key.visible)),
			keys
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
		attribution = attribute(raw, fileResolver(path.join(BENCH, 'apps', server.name), APPS[server.name].framework));
	}
	await context.close();
	return { ...result, errors, attribution };
}

async function phaseInteract(browser, servers, args) {
	const result = {};
	for (const server of servers) {
		process.stdout.write(`  interact ${server.name} `);
		const scenarios = {};
		for (const spec of INTERACTIONS) {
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
				scenarios[spec.id].defaultDelayMs = TOOLTIP_DELAY[server.name];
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
	const open = await measureAction(page, { selector: '[role="listbox"]' }, () =>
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
		for (const spec of LIST_STRESS.filter((entry) => !entry.only || entry.only === server.name)) {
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
		for (const name of STRESS) {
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
		for (const route of ['/kitchen-sink', ...COMPONENTS.map((name) => `/c/${name}`)]) {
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
	return attribute(profile, fileResolver(path.join(BENCH, 'apps', server.name), APPS[server.name].framework));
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
	return attribute(profile, fileResolver(path.join(BENCH, 'apps', server.name), APPS[server.name].framework));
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
		for (const spec of LIST_STRESS.filter((entry) => !entry.only || entry.only === server.name)) {
			const listSpec = { ...spec, role: 'combobox', probe: { selector: '[role="listbox"]' } };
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
// Versions

export async function versions(apps) {
	const out = {};
	const packages = {
		'hk-design': ['@human-kit/ui', 'svelte', '@sveltejs/kit', 'tailwindcss', 'vite'],
		'shadcn-svelte': ['shadcn-svelte', 'bits-ui', 'svelte', '@sveltejs/kit', 'tailwindcss', 'vite'],
		'shadcn-react': ['shadcn', 'radix-ui', 'cmdk', 'react', 'react-dom', 'tailwindcss', 'vite'],
		mui: ['@mui/material', '@emotion/react', 'react', 'react-dom', 'vite']
	};
	for (const name of apps) {
		const requireFromApp = createRequire(path.join(BENCH, 'apps', name, 'package.json'));
		out[name] = {};
		for (const pkg of packages[name]) {
			try {
				// Read the manifest off node_modules: some packages do not export ./package.json.
				const base = requireFromApp.resolve.paths(pkg).find((dir) => existsSync(path.join(dir, pkg, 'package.json')));
				const manifest = path.join(base, pkg, 'package.json');
				out[name][pkg] = JSON.parse(await readFile(manifest, 'utf8')).version;
			} catch {
				out[name][pkg] = 'unresolved';
			}
		}
	}
	// The kit is copied, not installed: the CLI version that copied it, from the live registry.
	if (out['hk-design']) out['hk-design']['@human-kit/design (CLI)'] = HK_DESIGN_CLI;
	return out;
}

// ---------------------------------------------------------------------------------------------

async function main() {
	const args = parseArgs(process.argv.slice(2));
	if (args.build) {
		const result = spawnSync(process.execPath, ['scripts/generate.mjs'], { cwd: BENCH, stdio: 'inherit' });
		if (result.status !== 0) throw new Error('generate failed');
		for (const name of args.apps) {
			console.log(`› building ${name}`);
			const build = spawnSync('pnpm', ['run', 'build'], {
				cwd: path.join(BENCH, 'apps', name),
				stdio: 'inherit',
				shell: true
			});
			if (build.status !== 0) throw new Error(`build of ${name} failed`);
		}
	}

	const servers = [];
	const browser = await chromium.launch({
		headless: !args.headed,
		args: ['--force-device-scale-factor=1']
	});
	const report = {
		label: args.label,
		createdAt: new Date().toISOString(),
		machine: {
			platform: process.platform,
			node: process.version,
			cpus: (await import('node:os')).cpus()[0]?.model,
			cores: (await import('node:os')).cpus().length,
			browser: `chromium ${browser.version()}`
		},
		runs: args.runs,
		throttle: args.throttle,
		versions: await versions(args.apps)
	};
	try {
		for (const name of args.apps) servers.push(await startServer(name));
		console.log(`› servers: ${servers.map((server) => `${server.name} ${server.baseUrl} (pid ${server.pid})`).join(', ')}`);

		const phases = {
			weight: () => phaseWeight(browser, servers, args),
			server: () => phaseServer(servers, args),
			load: () => phaseLoad(browser, servers, args),
			interact: () => phaseInteract(browser, servers, args),
			stress: () => phaseStress(browser, servers, args),
			axe: () => phaseAxe(browser, servers),
			profile: () => phaseProfile(browser, servers, args)
		};
		for (const phase of args.phases) {
			console.log(`› ${phase}`);
			report[phase] = await phases[phase]();
			await mkdir(RESULTS, { recursive: true });
			await writeFile(path.join(RESULTS, `${args.label}.json`), `${JSON.stringify(report, null, '\t')}\n`);
		}
	} finally {
		await browser.close();
		for (const server of servers) stopServer(server);
	}
	console.log(`› wrote results/${args.label}.json`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
	await main();
}

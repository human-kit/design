/**
 * The measurements of each component, on one or more built targets. With two targets every
 * sample is taken on one and then on the other, in an order that flips each run, so that what the
 * machine does in the meantime lands on both.
 *
 * Marginal means the component's page minus the page with no component.
 */

import os from 'node:os';
import { mainThread, memory, newPage, since, waitHydrated } from './browser.mjs';
import { calibrate } from './calibrate.mjs';
import { interact } from './interact.mjs';
import { interactionOf } from './specs.mjs';
import { pageCss, pageWeight } from './weight.mjs';

const progress = (text) => process.stdout.write(text);

/** Both orders, in turn: A B, B A, A B... */
const ordered = (servers, run) => (run % 2 ? [...servers].reverse() : servers);

/** Weight, DOM and SSR bytes: one load per page, and the same numbers on every machine. */
async function weightPhase({ browser, servers, components, kitchenSink }) {
	progress('› weight, DOM, SSR bytes ');
	const baseline = new Map();
	const read = async (server, route) => {
		const page = await pageWeight(browser, server.baseUrl, route, { idle: 100 });
		const css = server.tailwind ? await pageCss(server, route) : null;
		return {
			'weight.js.gzip': page.js.gzip,
			'weight.js.brotli': page.js.brotli,
			// A Tailwind app ships one stylesheet for all its pages, so the CSS of one page is
			// compiled apart. Emotion inlines in the HTML what a page uses.
			'weight.css.gzip': css ? css.gzip : page.css.gzip + page.inlineCss.gzip,
			'weight.css.brotli': css ? css.brotli : page.css.brotli + page.inlineCss.brotli,
			'dom.elements': page.domElements,
			'ssr.html.bytes': page.html.raw,
			'ssr.html.gzip': page.html.gzip,
			errors: page.errors
		};
	};
	const record = (server, subject, values, minus) => {
		const { errors, ...metrics } = values;
		for (const [metric, value] of Object.entries(metrics)) {
			server.results.add(subject, metric, value - (minus?.[metric] ?? 0));
		}
		for (const error of errors) server.results.error(subject, error, 'weight');
	};
	for (const server of servers) {
		baseline.set(server.name, await read(server, '/'));
		record(server, '_baseline', baseline.get(server.name));
		if (kitchenSink) {
			record(server, '_kitchen-sink', await read(server, '/kitchen-sink'));
		}
	}
	// Nothing here is a timing, so pages load side by side.
	const queue = [...components];
	const worker = async () => {
		for (let name = queue.shift(); name; name = queue.shift()) {
			for (const server of servers.filter((server) => server.components.has(name))) {
				try {
					record(server, name, await read(server, `/c/${name}`), baseline.get(server.name));
				} catch (error) {
					server.results.error(name, error, 'weight');
				}
			}
			progress('.');
		}
	};
	await Promise.all(Array.from({ length: Math.min(3, Math.ceil(os.availableParallelism() / 2)) }, worker));
	progress('\n');
}

const serverTiming = (response) =>
	Number((response.headers.get('server-timing') ?? '').match(/dur=([\d.]+)/)?.[1] ?? NaN);

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** Server render time. Each run is the median of 20 requests. Not throttled. */
async function ssrPhase({ servers, components, runs }) {
	progress('› SSR time ');
	const request = async (server, route) => {
		const response = await fetch(server.baseUrl + route);
		await response.arrayBuffer();
		if (!response.ok) throw new Error(`${route} answered ${response.status}.`);
		return serverTiming(response);
	};
	for (const name of ['_baseline', ...components]) {
		const route = name === '_baseline' ? '/' : `/c/${name}`;
		const measured = servers.filter((server) => name === '_baseline' || server.components.has(name));
		try {
			// Warm the server: the first requests load modules and fill the JIT.
			for (const server of measured) {
				for (let index = 0; index < 20; index += 1) await request(server, route);
			}
			for (let run = 0; run < runs; run += 1) {
				for (const server of ordered(measured, run)) {
					const times = [];
					for (let index = 0; index < 20; index += 1) times.push(await request(server, route));
					server.results.add(name, 'ssr.render_ms', median(times));
				}
			}
		} catch (error) {
			for (const server of measured) server.results.error(name, error, 'ssr');
		}
		progress('.');
	}
	progress('\n');
}

/** A hydrated page of a component, with the CDP counters on. */
async function componentPage(browser, server, name, throttle) {
	const opened = await newPage(browser, { throttle, timeout: 60_000 });
	await opened.cdp.send('Performance.enable');
	await opened.page.goto(`${server.baseUrl}/c/${name}`, { waitUntil: 'load' });
	await waitHydrated(opened.page, 200);
	return opened;
}

/** One change of the harness, timed to the next paint. */
async function change(page, cdp, method, value) {
	const before = await mainThread(cdp);
	const ms = await page.evaluate(
		async ([method, value]) => {
			const started = performance.now();
			window.__bench[method](value);
			await window.__nextPaint();
			return performance.now() - started;
		},
		[method, value]
	);
	return { ms, ...since(await mainThread(cdp), before) };
}

const record = (results, name, prefix, sample) => {
	results.add(name, `${prefix}_ms`, sample.ms);
	for (const part of ['script', 'layout', 'style']) results.add(name, `${prefix}.${part}_ms`, sample[part]);
};

async function cpuOnce(browser, server, name, spec, throttle) {
	const copies = spec.copies ?? 50;
	const mounting = await componentPage(browser, server, name, throttle);
	try {
		await change(mounting.page, mounting.cdp, 'setCount', 0);
		record(server.results, name, 'cpu.mount', await change(mounting.page, mounting.cdp, 'setCount', copies));
		await mounting.page.waitForTimeout(200);
		record(server.results, name, 'cpu.update', await change(mounting.page, mounting.cdp, 'setTick', 1));
		for (const error of mounting.errors) server.results.error(name, error, 'cpu');
	} finally {
		await mounting.context.close();
	}

	const interaction = interactionOf(spec, server.library);
	if (interaction.type === 'none') return;
	const acting = await componentPage(browser, server, name, throttle);
	try {
		const result = await interact(acting.page, acting.cdp, name, interaction);
		server.results.add(name, 'cpu.interaction_ms', result.visible);
		server.results.add(name, 'cpu.interaction.inp_ms', result.inp);
		for (const part of ['script', 'layout', 'style']) {
			server.results.add(name, `cpu.interaction.${part}_ms`, result[part]);
		}
		for (const error of acting.errors) server.results.error(name, error, 'cpu');
	} finally {
		await acting.context.close();
	}
}

const CYCLES = 10;

/**
 * Memory of N mounted copies, and what is still there after mounting and unmounting them ten
 * times more. The first cycle is not counted: it pays for what is built once.
 */
async function ramOnce(browser, server, name, spec) {
	const copies = spec.copies ?? 50;
	// What is held does not depend on the speed of the CPU: not throttled, so the cycles are quick.
	const { context, page, cdp } = await componentPage(browser, server, name, 1);
	const set = (count) =>
		page.evaluate(async (count) => {
			window.__bench.setCount(count);
			await window.__nextPaint();
		}, count);
	try {
		await set(0);
		await page.waitForTimeout(600);
		const empty = await memory(cdp);
		await set(copies);
		await page.waitForTimeout(600);
		const mounted = await memory(cdp);
		await set(0);
		await page.waitForTimeout(600);
		const first = await memory(cdp);
		for (let cycle = 0; cycle < CYCLES; cycle += 1) {
			await set(copies);
			await set(0);
		}
		await page.waitForTimeout(1000);
		const last = await memory(cdp);
		server.results.add(name, 'ram.heap_mount', mounted.heap - empty.heap);
		server.results.add(name, 'ram.nodes_mount', mounted.nodes - empty.nodes);
		server.results.add(name, 'ram.listeners_mount', mounted.listeners - empty.listeners);
		server.results.add(name, 'ram.heap_retained', last.heap - first.heap);
		server.results.add(name, 'ram.nodes_retained', last.nodes - first.nodes);
		server.results.add(name, 'ram.listeners_retained', last.listeners - first.listeners);
	} finally {
		await context.close();
	}
}

/** CPU and memory, component by component, the targets taking turns inside each run. */
async function browserPhase(options, phases) {
	const { browser, servers, components, specs, runs, throttle, ramRuns = runs } = options;
	progress(`› ${phases.join(' and ')} `);
	const once = { cpu: cpuOnce, ram: ramOnce };
	for (const [index, name] of components.entries()) {
		if (index % 15 === 0) for (const server of servers) await calibrate(browser, server.results, throttle);
		const measured = servers.filter((server) => server.components.has(name));
		const failed = new Set();
		for (const phase of phases) {
			// Memory is read, not timed: it needs fewer runs than a timing.
			const times = phase === 'ram' ? ramRuns : runs;
			for (let run = 0; run < times; run += 1) {
				for (const server of ordered(measured, run)) {
					if (failed.has(server)) continue;
					try {
						await once[phase](browser, server, name, specs.get(name), throttle);
					} catch (error) {
						// A component a version cannot run fails the same way every time.
						server.results.error(name, error, phase);
						failed.add(server);
					}
				}
			}
		}
		progress(failed.size ? 'x' : '.');
	}
	progress('\n');
}

export const COMPONENT_PHASES = ['weight', 'ssr', 'cpu', 'ram'];

/**
 * Runs the component phases. Each server carries `results`, `components` (a set: what it has a
 * page for) and `library` (which block of a spec it was built from).
 */
export async function measureComponents(options) {
	const { browser, servers, phases, throttle, runs } = options;
	const sample = async () => {
		for (const server of servers) await calibrate(browser, server.results, throttle);
	};
	for (let run = 0; run < Math.max(1, Math.min(runs, 3)); run += 1) await sample();
	if (phases.includes('weight')) await weightPhase(options);
	if (phases.includes('ssr')) await ssrPhase(options);
	const timed = phases.filter((phase) => phase === 'cpu' || phase === 'ram');
	if (timed.length) await browserPhase(options, timed);
	await sample();
}

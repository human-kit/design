/**
 * What runs in the page: the observers, the frame-accurate probes that say when a change is on
 * screen, and the Chrome DevTools counters.
 */

export const VIEWPORT = { width: 1280, height: 800 };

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
	for (const type of [
		'pointerdown',
		'pointerover',
		'pointermove',
		'keydown',
		'wheel',
		'change'
	]) {
		addEventListener(type, (event) => m.inputs.push({ type, at: event.timeStamp }), {
			capture: true,
			passive: true
		});
	}

	/**
	 * Polls a condition once per frame and records when the first frame where it held finished
	 * rendering: the frame the change became visible.
	 *
	 * `probe` is one of `{ visible: css }`, `{ text: css, not? }` (without `not`: differs from
	 * what it says now), `{ attribute: css, name, not? | is? }`, `{ count: css }`,
	 * `{ value: css }`, `{ scrolled: css }`, `{ mutation: css }` and `{ state: 'on' }`, which is
	 * about `target`, the element acted on.
	 */
	window.__watch = (probe, target) => {
		const shown = (element) =>
			element &&
			element.isConnected &&
			element.getClientRects().length > 0 &&
			getComputedStyle(element).visibility !== 'hidden';
		const one = (css) => document.querySelector(css);
		const count = (css) => document.querySelectorAll(css).length;
		const scroller = (css) => {
			for (let element = one(css); element; element = element.parentElement) {
				if (element.scrollTop > 0) return element.scrollTop;
			}
			return document.scrollingElement.scrollTop;
		};
		const on = (element) =>
			element?.checked === true ||
			['aria-checked', 'aria-pressed', 'aria-selected'].some(
				(name) => element?.getAttribute(name) === 'true'
			);
		const read = () => {
			if (probe.count !== undefined) return count(probe.count);
			if (probe.value !== undefined) return one(probe.value)?.value;
			if (probe.text !== undefined) return one(probe.text)?.textContent.trim();
			if (probe.attribute !== undefined) return one(probe.attribute)?.getAttribute(probe.name);
			if (probe.scrolled !== undefined) return scroller(probe.scrolled);
			return undefined;
		};
		const initial = read();
		let mutated = false;
		let observer;
		if (probe.mutation !== undefined) {
			observer = new MutationObserver(() => (mutated = true));
			for (const element of document.querySelectorAll(probe.mutation)) {
				observer.observe(element, {
					subtree: true,
					childList: true,
					attributes: true,
					characterData: true
				});
			}
		}
		const watch = { startedAt: performance.now(), found: null, initial, final: null };
		window.__currentWatch = watch;
		const holds = () => {
			if (probe.mutation !== undefined) return mutated;
			if (probe.visible !== undefined) {
				return [...document.querySelectorAll(probe.visible)].some(shown);
			}
			if (probe.state !== undefined) return on(target);
			const now = read();
			if (now === undefined) return false;
			watch.final = now;
			if (probe.attribute !== undefined && probe.is !== undefined) return now === probe.is;
			if (probe.not !== undefined) return now !== null && now !== probe.not;
			return now !== initial;
		};
		const step = () => {
			if (holds()) {
				observer?.disconnect();
				// The frame that shows the change renders after this callback; a message task runs
				// once that rendering is done, so its time is when the frame was ready to present.
				const channel = new MessageChannel();
				channel.port1.onmessage = () => (watch.found = performance.now());
				channel.port2.postMessage(0);
				return;
			}
			if (window.__currentWatch === watch) requestAnimationFrame(step);
		};
		requestAnimationFrame(step);
	};

	/** Resolves once the frame after the current task has been produced. */
	window.__nextPaint = () =>
		new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
}

/** A fresh context: no HTTP cache, no warm JIT for the page. */
export async function newPage(browser, { throttle = 1, timeout = 180_000 } = {}) {
	const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: 1 });
	// Playwright actions wait forever by default; a stuck run must fail, not hang the session.
	// Generous: a 5,000-option list can block a throttled main thread for over a minute.
	context.setDefaultTimeout(timeout);
	const page = await context.newPage();
	await page.addInitScript(instrument);
	const cdp = await context.newCDPSession(page);
	if (throttle > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
	const errors = [];
	page.on('pageerror', (error) => errors.push(String(error.message ?? error)));
	page.on('console', (message) => {
		if (['error', 'warning'].includes(message.type())) errors.push(message.text());
	});
	return { context, page, cdp, errors };
}

export async function waitHydrated(page, idleMs = 500) {
	await page.waitForFunction(() => performance.getEntriesByName('bench-hydrated').length > 0, undefined, {
		timeout: 60_000
	});
	if (idleMs) await page.waitForTimeout(idleMs);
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
 * `inp` is null when no event crossed the 16 ms Event Timing threshold. `inputs` are the events
 * that can be the input the latency counts from.
 */
export async function measureAction(
	page,
	probe,
	act,
	{ target, inputs = ['pointerdown', 'pointerover', 'keydown'], timeout = 180_000, settle = 400 } = {}
) {
	await page.evaluate(([probe, target]) => window.__watch(probe, target), [probe, target ?? null]);
	const since = await page.evaluate(() => window.__currentWatch.startedAt);
	await act();
	await page.waitForFunction(() => window.__currentWatch.found !== null, undefined, { timeout });
	await page.waitForTimeout(settle);
	const watch = await page.evaluate(
		([since, inputs]) => {
			const input = window.__m.inputs.find(
				(entry) => entry.at >= since - 1 && inputs.includes(entry.type)
			);
			return {
				found: window.__currentWatch.found,
				inputAt: input?.at ?? window.__currentWatch.startedAt,
				final: window.__currentWatch.final
			};
		},
		[since, inputs]
	);
	return {
		inp: await readInp(page, since),
		visible: Math.max(0, watch.found - watch.inputAt),
		final: watch.final
	};
}

/** Where the main thread's time went so far, in ms. */
export async function mainThread(cdp) {
	const { metrics } = await cdp.send('Performance.getMetrics');
	const ms = (name) => (metrics.find((metric) => metric.name === name)?.value ?? 0) * 1000;
	return {
		script: ms('ScriptDuration'),
		layout: ms('LayoutDuration'),
		style: ms('RecalcStyleDuration'),
		task: ms('TaskDuration')
	};
}

export const since = (after, before) =>
	Object.fromEntries(Object.keys(after).map((key) => [key, after[key] - before[key]]));

/** Heap, DOM nodes and event listeners, after a forced collection. */
export async function memory(cdp) {
	await cdp.send('HeapProfiler.collectGarbage');
	await cdp.send('HeapProfiler.collectGarbage');
	const { usedSize } = await cdp.send('Runtime.getHeapUsage');
	const { nodes, jsEventListeners } = await cdp.send('Memory.getDOMCounters');
	return { heap: usedSize, nodes, listeners: jsEventListeners };
}

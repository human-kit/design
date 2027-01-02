/**
 * A workload with no library in it, run in every run. Dividing a timing by the calibration of
 * the same file makes runs of different machines comparable.
 */

import { mainThread, newPage, since } from './browser.mjs';

/** Objects, strings and sorting, then three thousand rows laid out twice. */
async function browserWorkload() {
	const started = performance.now();
	let hash = 0;
	for (let index = 0; index < 2_000_000; index += 1) hash = (hash + Math.imul(index, 2654435761)) | 0;
	const items = Array.from({ length: 20_000 }, (_, index) => ({ id: index, label: `Item ${(index * 7919) % 20_000}` }));
	JSON.parse(JSON.stringify(items)).sort((a, b) => (a.label < b.label ? -1 : 1));
	const host = document.body.appendChild(document.createElement('div'));
	for (let index = 0; index < 3000; index += 1) {
		const row = document.createElement('div');
		row.style.cssText = 'display:flex;padding:2px;border:1px solid #ccc';
		row.innerHTML = `<span>Row ${index}</span><b>${hash & 7}</b>`;
		host.append(row);
	}
	host.getBoundingClientRect();
	for (const row of host.children) row.style.width = '240px';
	host.getBoundingClientRect();
	await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
	const elapsed = performance.now() - started;
	host.remove();
	return elapsed;
}

/** The kind of work a server render is: many small strings. */
function serverWorkload() {
	const started = performance.now();
	const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
	let length = 0;
	for (let page = 0; page < 20; page += 1) {
		let html = '';
		for (let index = 0; index < 5000; index += 1) {
			html += `<div class="row ${index % 2 ? 'odd' : 'even'}"><span>${escape(`Row <${index}> & co`)}</span></div>`;
		}
		length += Buffer.byteLength(html);
	}
	return length ? performance.now() - started : 0;
}

/** Adds one sample of each calibration metric, measured at the run's CPU throttle. */
export async function calibrate(browser, results, throttle) {
	const { context, page, cdp } = await newPage(browser, { throttle });
	// The workload is the page's own script, started from a task of its own: what runs inside an
	// evaluation is not counted as script time.
	await page.setContent(
		`<!doctype html><body><script>${browserWorkload}
window.__calibrate = () => new Promise((resolve) => setTimeout(() => browserWorkload().then(resolve)));</script></body>`
	);
	await cdp.send('Performance.enable');
	const before = await mainThread(cdp);
	const elapsed = await page.evaluate(() => window.__calibrate());
	const used = since(await mainThread(cdp), before);
	await context.close();
	results.add('_calibration', 'cpu.ms', elapsed);
	results.add('_calibration', 'cpu.mount.script_ms', used.script);
	results.add('_calibration', 'cpu.mount.layout_ms', used.layout);
	results.add('_calibration', 'cpu.mount.style_ms', used.style);
	results.add('_calibration', 'ssr.render_ms', serverWorkload());
}

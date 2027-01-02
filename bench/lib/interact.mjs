/**
 * Performs the main interaction of a component, as its spec declares it, and times it.
 *
 * `{ type, target, result, ... }`: `target` is `{ role, name }` or `{ css }`, found inside the
 * component's section; `result` is a probe of `browser.mjs`.
 *
 *   click, hover          the target
 *   type   text           types into the target, timing each key
 *   press  key, fill?     focuses the target, types `fill` untimed, times the key
 *   drag   by: { x, y }   presses the target and times the move
 *   scroll by: { y }      wheels over the target
 *   upload                gives the target a file
 *   none   reason         a component that only shows
 */

import { mainThread, measureAction, since } from './browser.mjs';

export function locate(page, name, interaction) {
	const scope = page.locator(`section[data-bench="${name}"]`).first();
	const { role, name: label, css } = interaction.target;
	if (css) return scope.locator(css).first();
	const exact = interaction.exact ?? true;
	return scope.getByRole(role, label ? { name: label, exact } : {}).first();
}

async function centreOf(element) {
	await element.scrollIntoViewIfNeeded();
	const box = await element.boundingBox();
	if (!box) throw new Error('The target has no box.');
	return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/**
 * Runs the interaction on a hydrated page of the component. Returns the input-to-paint latency,
 * the INP and the main-thread time, or null for a component with nothing to do.
 */
export async function interact(page, cdp, name, interaction, { timeout = 30_000, settle } = {}) {
	if (interaction.type === 'none') return null;
	const element = locate(page, name, interaction);
	await element.waitFor({ state: 'attached', timeout });
	// Handle and position are taken before anything is timed: a role query runs Playwright's own
	// accessibility code in the page, which must not land in the measurement.
	const target = await element.elementHandle();
	const probe = interaction.result;
	const options = { target, timeout, settle };
	const idle = () => page.waitForTimeout(150);
	let act;
	const point = ['upload', 'type', 'press'].includes(interaction.type) ? null : await centreOf(element);
	const results = [];
	const run = async (act, extra = {}) => {
		const before = await mainThread(cdp);
		const result = await measureAction(page, probe, act, { ...options, ...extra });
		results.push({ ...result, ...since(await mainThread(cdp), before) });
	};

	switch (interaction.type) {
		case 'click':
			// The pointer is there before the clock starts, so that hover styles are not counted.
			await page.mouse.move(point.x, point.y);
			await idle();
			await run(async () => {
				await page.mouse.down();
				await page.mouse.up();
			});
			break;
		case 'hover':
			await run(() => page.mouse.move(point.x, point.y));
			break;
		case 'type':
			await element.scrollIntoViewIfNeeded();
			await element.click();
			await idle();
			for (const key of interaction.text) {
				await run(() => page.keyboard.type(key));
			}
			break;
		case 'press':
			await element.scrollIntoViewIfNeeded();
			await element.focus();
			if (interaction.fill) await page.keyboard.type(interaction.fill);
			await idle();
			await run(() => page.keyboard.press(interaction.key));
			break;
		case 'drag': {
			const { x = 0, y = 0 } = interaction.by;
			await page.mouse.move(point.x, point.y);
			await idle();
			await page.mouse.down();
			await idle();
			await run(() => page.mouse.move(point.x + x, point.y + y, { steps: 4 }), {
				inputs: ['pointermove']
			});
			await page.mouse.up();
			break;
		}
		case 'scroll':
			await page.mouse.move(point.x, point.y);
			await idle();
			await run(() => page.mouse.wheel(interaction.by.x ?? 0, interaction.by.y ?? 0), {
				inputs: ['wheel']
			});
			break;
		case 'upload':
			await run(
				() =>
					element.setInputFiles({
						name: 'results.pdf',
						mimeType: 'application/pdf',
						buffer: Buffer.from('%PDF-1.4 bench')
					}),
				{ inputs: ['change'] }
			);
			break;
		default:
			throw new Error(`Unknown interaction: ${interaction.type}`);
	}

	// The worst key of a typed word, and the main thread's time for the whole of it.
	const total = (key) => results.reduce((sum, result) => sum + result[key], 0);
	const inps = results.map((result) => result.inp).filter((value) => value !== null);
	return {
		visible: Math.max(0, Math.max(...results.map((result) => result.visible)) - (interaction.delayMs ?? 0)),
		// Below the 16 ms threshold of Event Timing there is no entry: it counts as 16.
		inp: inps.length ? Math.max(...inps) : 16,
		script: total('script'),
		layout: total('layout'),
		style: total('style')
	};
}

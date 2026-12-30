import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import {
	rubberband,
	springAt,
	springEasing,
	springs,
	type SpringName
} from '../../registry/src/lib/motion';

async function load(page: Page) {
	await page.goto('/lab/motion');
	await page.locator('main[data-hydrated]').waitFor();
}

const run = (page: Page) =>
	page.evaluate(() =>
		(window as unknown as { run: () => { value: number; velocity: number } | undefined }).run()
	);
const left = async (page: Page) => (await page.locator('[data-box]').boundingBox())!.x;

test("the theme's springs are the ones the script uses", async () => {
	const theme = await readFile('../registry/src/styles/theme.css', 'utf8');
	const flat = theme.replace(/\s+/g, '');
	for (const name of Object.keys(springs) as SpringName[]) {
		const { duration, easing } = springEasing(name);
		expect(flat).toContain(`--duration-spring-${name}:${duration}ms;`);
		expect(flat).toContain(`--ease-spring-${name}:${easing.replace(/\s+/g, '')};`);
	}
});

test('only a thrown spring passes its mark, and a rubber band gives less and less', () => {
	const past = (name: SpringName) =>
		Math.min(...Array.from({ length: 100 }, (_, i) => springAt(name, i / 100, 1)));
	for (const name of ['default', 'snappy', 'soft'] as const) expect(past(name)).toBeGreaterThan(0);
	expect(past('throw')).toBeLessThan(-0.01);
	expect(rubberband(100, 400)).toBeLessThan(100);
	expect(rubberband(200, 400) - rubberband(100, 400)).toBeLessThan(rubberband(100, 400));
});

test('a spring turned half way goes on from where it is, with its speed', async ({ page }) => {
	await load(page);
	const start = await left(page);
	await page.getByRole('button', { name: 'Right' }).click();
	await expect.poll(async () => (await run(page))?.value).toBeGreaterThan(40);
	const [before, at] = [await run(page), await left(page)];
	expect(before!.velocity).toBeGreaterThan(0);
	await page.getByRole('button', { name: 'Left' }).click();
	// No jump: it is where it was, or a little further on with the speed it had.
	expect((await left(page)) - at).toBeGreaterThan(-20);
	await expect.poll(() => left(page)).toBeCloseTo(start, 0);
});

test('the rows left behind slide into the gap', async ({ page }) => {
	await load(page);
	const second = page.getByRole('listitem').filter({ hasText: 'Julieta' });
	const before = (await second.boundingBox())!.y;
	await page.getByRole('button', { name: 'Remove' }).click();
	const flying = await second.evaluate((node) => node.getAnimations().length);
	expect(flying).toBe(1);
	await expect.poll(async () => (await second.boundingBox())!.y).toBeLessThan(before - 30);
});

test('a row that changes line moves along both axes, and rests with no offset', async ({
	page
}) => {
	await load(page);
	const list = page.getByRole('list');
	await list.evaluate((node) => {
		node.style.cssText = 'flex-direction: row; flex-wrap: wrap; width: 200px';
		for (const row of node.children) (row as HTMLElement).style.width = '90px';
	});
	const third = list.getByRole('listitem').nth(2);
	await page.waitForTimeout(1000);
	await third.evaluate((node) => (node.dataset.probe = ''));
	await page.getByRole('button', { name: 'Remove' }).click();
	const moved = () =>
		page.locator('[data-probe]').evaluate((node) => {
			const css = getComputedStyle(node);
			return [css.translate !== 'none', css.transform !== 'none'];
		});
	await expect.poll(moved, { intervals: [10] }).toEqual([true, true]);
	await expect.poll(moved).toEqual([false, false]);
});

test('the pill travels to what was chosen', async ({ page }) => {
	await load(page);
	const month = page.getByRole('button', { name: 'Month' });
	await month.click();
	const pill = page.locator('[data-pill]');
	await expect
		.poll(async () => Math.abs((await pill.boundingBox())!.x - (await month.boundingBox())!.x))
		.toBeLessThan(1);
});

test('reduced motion goes to the end at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await load(page);
	await page.getByRole('button', { name: 'Right' }).click();
	expect(await page.locator('[data-box]').evaluate((node) => node.getAnimations().length)).toBe(0);
});

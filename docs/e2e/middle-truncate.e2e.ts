import { expect, test, type Locator } from '@playwright/test';

// A long file name in the drop zone's list, on a phone: cut in the middle, so its extension shows,
// without pushing the row past the screen. A short one shows whole, with no gap at the join.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

const LONG = '1797288114184154961998441033658010336580.jpg';
const SHORT = 'dni-frente.jpg';

const file = (name: string, size: number) => ({
	name,
	mimeType: 'image/jpeg',
	buffer: Buffer.alloc(size)
});

/** The drawn halves of a row's name, and how each sits. */
const halves = (row: Locator) =>
	row.locator('[aria-hidden="true"]').evaluate((visual) => {
		const [head, tail] = Array.from(visual.children) as HTMLElement[];
		const box = (node: Element) => node.getBoundingClientRect();
		return {
			head: head.textContent ?? '',
			tail: tail.textContent ?? '',
			headClipped: head.scrollWidth > head.clientWidth,
			headLeft: box(head).left,
			headRight: box(head).right,
			headWidth: box(head).width,
			tailLeft: box(tail).left,
			tailRight: box(tail).right,
			tailWidth: box(tail).width,
			tailClipped: tail.scrollWidth > tail.clientWidth
		};
	});

test.describe('middle truncation on a phone', () => {
	test.use(phone);

	test('a long file name keeps its extension and a short one shows whole', async ({ page }) => {
		await page.goto('/docs/components/dropzone');
		await page.waitForLoadState('networkidle');
		// The reading demo: it takes several files.
		const zone = page.locator('main button[aria-label="Lab results"]').nth(1);
		await zone.scrollIntoViewIfNeeded();
		const [chooser] = await Promise.all([page.waitForEvent('filechooser'), zone.click()]);
		await chooser.setFiles([file(LONG, 7_130_000), file(SHORT, 48_000)]);

		const list = zone.locator('xpath=following::ul[1]');
		const rows = list.locator('li');
		await expect(rows).toHaveCount(2);
		const long = rows.nth(0);
		const short = rows.nth(1);

		// The long name: its start shrinks behind an ellipsis, its end and extension stay whole.
		const cut = await halves(long);
		expect(cut.head + cut.tail).toBe(LONG);
		expect(cut.tail.endsWith('.jpg')).toBe(true);
		expect(cut.headClipped).toBe(true);
		expect(cut.tailClipped).toBe(false);
		expect(cut.headWidth).toBeGreaterThan(40);
		// The ellipsis is in the middle: the tail follows the head with no gap.
		expect(Math.abs(cut.tailLeft - cut.headRight)).toBeLessThan(0.5);
		await expect(long.locator('[aria-hidden="true"] > span').last()).toBeVisible();

		// The long name does not widen its row: both rows overflow by the same amount (the remove
		// button's touch area reaches past the row's edge on purpose) and stay on the screen.
		const fits = (row: Locator) =>
			row.evaluate((node) => ({
				overflow: node.scrollWidth - node.clientWidth,
				right: node.getBoundingClientRect().right,
				documentOverflow: document.documentElement.scrollWidth - innerWidth
			}));
		const [longFit, shortFit] = [await fits(long), await fits(short)];
		expect(longFit.overflow).toBe(shortFit.overflow);
		expect(longFit.right).toBeLessThanOrEqual(390);
		expect(longFit.documentOverflow).toBeLessThanOrEqual(0);
		const size = long.getByText('6.8 MB');
		const sizeBox = await size.boundingBox();
		expect(sizeBox!.x).toBeGreaterThanOrEqual(cut.tailRight);

		// The short name: whole, no ellipsis, no gap at the join.
		const whole = await halves(short);
		expect(whole.head + whole.tail).toBe(SHORT);
		expect(whole.headClipped).toBe(false);
		expect(Math.abs(whole.tailLeft - whole.headRight)).toBeLessThan(0.5);

		// A screen reader hears each name whole, and a copy of the list takes it whole.
		await expect(list).toMatchAriaSnapshot(`
			- list:
			  - listitem:
			    - text: ${LONG} 6.8 MB
			    - button
			  - listitem:
			    - text: ${SHORT} 47 KB
			    - button
		`);
		const copied = await list.evaluate((node) => {
			const range = document.createRange();
			range.selectNodeContents(node);
			const selection = getSelection()!;
			selection.removeAllRanges();
			selection.addRange(range);
			return selection.toString();
		});
		expect(copied).toContain(LONG);
		expect(copied).toContain(SHORT);
		expect(copied).not.toContain(cut.head + '\n');
	});
});

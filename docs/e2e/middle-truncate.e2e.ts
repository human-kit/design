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

	// The halves are two boxes in a row: they must take the order of the name's own script.
	for (const { title, name, page: direction, first } of [
		{ title: 'a Latin name on a right to left page', name: LONG, page: 'rtl', first: 'left' },
		{
			title: 'a Hebrew name on a left to right page',
			name: 'תוצאות-בדיקות-הדם-המלאות-של-המטופל-מחודש-אוגוסט.pdf',
			page: 'ltr',
			first: 'right'
		}
	]) {
		test(`${title} reads in its own order, from the start of its row`, async ({ page }) => {
			await page.goto('/docs/components/dropzone');
			await page.waitForLoadState('networkidle');
			const zone = page.locator('main button[aria-label="Lab results"]').nth(1);
			await zone.scrollIntoViewIfNeeded();
			const [chooser] = await Promise.all([page.waitForEvent('filechooser'), zone.click()]);
			await chooser.setFiles([file(name, 7_130_000), file(SHORT, 48_000)]);
			await page.evaluate((dir) => (document.documentElement.dir = dir), direction);
			const list = zone.locator('xpath=following::ul[1]');
			const rows = list.locator('li');
			await expect(rows).toHaveCount(2);

			const cut = await halves(rows.nth(0));
			expect(cut.head + cut.tail).toBe(name);
			expect(cut.headClipped).toBe(true);
			expect(cut.tailClipped).toBe(false);
			// The tail follows the head in the name's reading order, with no gap.
			const gap = first === 'left' ? cut.tailLeft - cut.headRight : cut.headLeft - cut.tailRight;
			expect(Math.abs(gap)).toBeLessThan(0.5);

			// Each name starts where its row starts, short ones too.
			for (const row of await rows.all()) {
				const edge = await row.evaluate((node) => {
					const style = getComputedStyle(node);
					const box = node.getBoundingClientRect();
					const visual = node.querySelector('[aria-hidden="true"]')!.getBoundingClientRect();
					return style.direction === 'rtl'
						? box.right - parseFloat(style.paddingRight) - visual.right
						: visual.left - box.left - parseFloat(style.paddingLeft);
				});
				expect(Math.abs(edge)).toBeLessThan(0.5);
			}

			// The words spoken and copied are the name itself, as it was.
			await expect(rows.nth(0)).toMatchAriaSnapshot(`
				- listitem:
				  - text: ${name} 6.8 MB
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
			expect(copied).toContain(name);
		});
	}
});

// Each half is laid out alone, yet the characters must stand as in the name written in one piece.
test('a name with two directions draws in the halves as it does whole', async ({ page }) => {
	const names = [
		'דוח version 2 final.pdf',
		'report תוצאות 20261231.pdf',
		'ה (final).pdf',
		'דוח 50% done.pdf'
	];
	await page.goto('/docs/components/dropzone');
	await page.waitForLoadState('networkidle');
	const zone = page.locator('main button[aria-label="Lab results"]').nth(1);
	await zone.scrollIntoViewIfNeeded();
	const [chooser] = await Promise.all([page.waitForEvent('filechooser'), zone.click()]);
	await chooser.setFiles(names.map((name) => file(name, 48_000)));
	const rows = zone.locator('xpath=following::ul[1]').locator('li');
	await expect(rows).toHaveCount(names.length);

	for (const [index, name] of names.entries()) {
		const visual = rows.nth(index).locator('[aria-hidden="true"]');
		expect((await halves(rows.nth(index))).headClipped).toBe(false);
		const [split, whole] = await visual.evaluate((drawn, name) => {
			// The places of the characters in the name, from the left of the screen to its right.
			const order = (root: Element) => {
				const found: [number, number][] = [];
				const range = document.createRange();
				const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
				let offset = 0;
				for (let node = walker.nextNode(); node; node = walker.nextNode()) {
					const { length } = node.textContent!;
					for (let at = 0; at < length; at++) {
						range.setStart(node, at);
						range.setEnd(node, at + 1);
						found.push([range.getBoundingClientRect().left, offset + at]);
					}
					offset += length;
				}
				return found.sort(([a], [b]) => a - b).map(([, at]) => at);
			};
			const reference = document.body.appendChild(document.createElement('span'));
			reference.dir = 'auto';
			reference.style.cssText = `white-space: pre; font: ${getComputedStyle(drawn).font}`;
			reference.textContent = name;
			const both = [order(drawn), order(reference)];
			reference.remove();
			return both;
		}, name);
		expect(split, name).toEqual(whole);
	}
});

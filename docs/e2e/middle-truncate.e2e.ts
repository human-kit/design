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

/** The name as a row draws it, one line of text over the halves, and the room it has. */
const drawn = (row: Locator) =>
	row.locator('[aria-hidden="true"]').evaluate((visual) => {
		const line = visual.lastElementChild as HTMLElement;
		const text = line.textContent ?? '';
		const [start, end = ''] = text.split('…');
		const range = document.createRange();
		const width = (from: number, to: number) => {
			range.setStart(line.firstChild!, from);
			range.setEnd(line.firstChild!, to);
			return range.getBoundingClientRect().width;
		};
		const { left, right } = line.getBoundingClientRect();
		return {
			text,
			start,
			end,
			cut: text.includes('…'),
			startWidth: width(0, start.length),
			endWidth: width(text.length - end.length, text.length),
			left,
			right,
			room: visual.parentElement!.clientWidth,
			width: right - left
		};
	});

/** The line is as long as its room takes: it fits, with less than two letters to spare. */
function expectFitted(line: Awaited<ReturnType<typeof drawn>>) {
	expect(line.cut, line.text).toBe(true);
	expect(line.width, line.text).toBeLessThanOrEqual(line.room + 0.5);
	expect(line.room - line.width, line.text).toBeLessThan(18);
}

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

		// The long name: one run of text, cut at the middle of what fits, its extension whole.
		const cut = await drawn(long);
		expectFitted(cut);
		expect(LONG.startsWith(cut.start)).toBe(true);
		expect(LONG.endsWith(cut.end)).toBe(true);
		expect(cut.end.endsWith('.jpg')).toBe(true);
		expect(Math.abs(cut.startWidth - cut.endWidth)).toBeLessThan(16);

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
		expect(sizeBox!.x).toBeGreaterThanOrEqual(cut.right);

		// The short name: whole, no ellipsis.
		expect((await drawn(short)).text).toBe(SHORT);

		// As the room changes the cut follows it, both ways.
		const narrow = (width: string) =>
			list.evaluate((node, width) => ((node as HTMLElement).style.maxWidth = width), width);
		await narrow('220px');
		await expect.poll(async () => (await drawn(long)).text.length).toBeLessThan(cut.text.length);
		const narrower = await drawn(long);
		expectFitted(narrower);
		expect(narrower.end.endsWith('.jpg')).toBe(true);
		await narrow('');
		await expect.poll(async () => (await drawn(long)).text).toBe(cut.text);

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
		expect(copied).not.toContain('…');
	});

	// The cut name takes the order of its own script, and starts where its row starts.
	for (const { title, name, page: direction } of [
		{ title: 'a Latin name on a right to left page', name: LONG, page: 'rtl' },
		{
			title: 'a Hebrew name on a left to right page',
			name: 'תוצאות-בדיקות-הדם-המלאות-של-המטופל-מחודש-אוגוסט.pdf',
			page: 'ltr'
		}
	]) {
		test(`${title} reads in its own order, from the start of its row`, async ({ page }) => {
			await page.goto('/docs/components/dropzone');
			await page.waitForLoadState('networkidle');
			await page.evaluate((dir) => (document.documentElement.dir = dir), direction);
			const zone = page.locator('main button[aria-label="Lab results"]').nth(1);
			await zone.scrollIntoViewIfNeeded();
			const [chooser] = await Promise.all([page.waitForEvent('filechooser'), zone.click()]);
			await chooser.setFiles([file(name, 7_130_000), file(SHORT, 48_000)]);
			const list = zone.locator('xpath=following::ul[1]');
			const rows = list.locator('li');
			await expect(rows).toHaveCount(2);

			const cut = await drawn(rows.nth(0));
			expectFitted(cut);
			expect(name.startsWith(cut.start)).toBe(true);
			expect(name.endsWith(cut.end)).toBe(true);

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

// A name that fits stands as the same name written in one piece, its two directions and all.
test('a name with two directions draws as it does whole', async ({ page }) => {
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
		expect((await drawn(rows.nth(index))).text).toBe(name);
		const [shown, whole] = await visual.evaluate((drawn, name) => {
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
			const both = [order(drawn.lastElementChild!), order(reference)];
			reference.remove();
			return both;
		}, name);
		expect(shown, name).toEqual(whole);
	}
});

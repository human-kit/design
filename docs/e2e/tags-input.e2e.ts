import { expect, test, type Page } from '@playwright/test';

async function load(page: Page) {
	await page.goto('/lab/tags-input');
	await page.locator('main[data-hydrated]').waitFor();
}

const box = (page: Page, name: string) =>
	page.locator('[data-tags-input-control]').filter({ has: page.getByRole('textbox', { name }) });

test('at one line it is as tall as an input of its size', async ({ page }) => {
	await load(page);
	for (const size of ['sm', 'default', 'lg']) {
		const heights = await page
			.getByTestId(size)
			.locator('input[data-input-root], [data-tags-input-control]')
			.evaluateAll((list) => list.map((node) => (node as HTMLElement).offsetHeight));
		expect(new Set(heights).size, size).toBe(1);
	}
});

test('tags are typed, pasted, removed and sent with the form', async ({ page }) => {
	await load(page);
	const field = page.getByRole('textbox', { name: 'Topics' });
	await field.fill('Genética');
	await field.press('Enter');
	await field.pressSequentially('Andrología,');
	await box(page, 'Topics').getByRole('button', { name: 'Remove FIV' }).click();
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page.getByTestId('sent')).toHaveText('Ovodonación|Genética|Andrología');
});

test('a second tag of the same text says why it was not added', async ({ page }) => {
	await load(page);
	const field = page.getByRole('textbox', { name: 'Topics' });
	await field.fill('FIV');
	await field.press('Enter');
	await expect(page.locator('form [data-duplicate]')).toHaveText('FIV');
	await expect(page.locator('form p', { hasText: 'FIV' })).toBeVisible();
	await expect(box(page, 'Topics')).toHaveAttribute('data-invalid', 'true');
});

test('clear empties the field, and then the button goes', async ({ page }) => {
	await load(page);
	const clear = box(page, 'Topics').getByRole('button', { name: 'Remove all tags' });
	await clear.click();
	await expect(box(page, 'Topics').locator('[data-tags-input-tag]')).toHaveCount(0);
	await expect(clear).toBeHidden();
	await expect(page.getByRole('textbox', { name: 'Topics' })).toBeFocused();
});

test('read-only and disabled tags have no button to remove them', async ({ page }) => {
	await load(page);
	for (const name of ['Read only', 'Disabled']) {
		await expect(box(page, name).locator('[data-tags-input-tag-remove]')).toHaveCount(0);
	}
});

// Where the text of each field starts, from the left of the page.
const textStarts = (page: Page, size: string, variant: string) =>
	Promise.all(
		['Input', 'Empty'].map((name) =>
			page
				.getByTestId(size)
				.getByRole('textbox', { name: `${name} ${variant}`, exact: true })
				.evaluate((node) => {
					const left = node.getBoundingClientRect().left;
					return left + parseFloat(getComputedStyle(node).paddingLeft);
				})
		)
	);

async function expectAlignedText(page: Page) {
	for (const size of ['sm', 'default', 'lg'])
		for (const variant of ['default', 'filled', 'ghost', 'underline']) {
			const [input, empty] = await textStarts(page, size, variant);
			expect(empty, `${size} ${variant}`).toBeCloseTo(input, 1);
		}
}

test('empty, its text starts where an input does', async ({ page }) => {
	await load(page);
	await expectAlignedText(page);
});

test.describe('with a finger', () => {
	test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });

	test('empty, its text starts where an input does', async ({ page }) => {
		await load(page);
		await expectAlignedText(page);
	});

	test('a tap removes a tag', async ({ page }) => {
		await load(page);
		await box(page, 'Topics').getByRole('button', { name: 'Remove FIV' }).tap();
		await expect(box(page, 'Topics').locator('[data-tags-input-tag]')).toHaveText(['Ovodonación']);
	});
});

test('the server draws the tags and their fields', async ({ browser, baseURL }) => {
	const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
	const page = await context.newPage();
	await page.goto('/lab/tags-input');
	await expect(box(page, 'Topics').locator('[data-tags-input-tag]')).toHaveText([
		'FIV',
		'Ovodonación'
	]);
	await expect(page.locator('input[type=hidden][name=topics]')).toHaveCount(2);
	await context.close();
});

test('no errors in the console', async ({ page }) => {
	const errors: string[] = [];
	page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
	page.on('pageerror', (error) => errors.push(error.message));
	await load(page);
	expect(errors).toEqual([]);
});

// Where each chip is drawn and where the layout puts it: the same once everything has settled.
const astray = (page: Page) =>
	page
		.locator('form [data-tags-input-tag]')
		.evaluateAll((chips) =>
			chips.filter((chip) => {
				const { translate, transform } = getComputedStyle(chip);
				return translate !== 'none' || transform !== 'none';
			})
		)
		.then((list) => list.length);

test('a typed tag forms where it was typed, and the box grows with a spring', async ({ page }) => {
	await load(page);
	const field = page.getByRole('textbox', { name: 'Topics' });
	const control = box(page, 'Topics');
	const low = (await control.boundingBox())!.height;
	for (const name of ['Genética', 'Andrología', 'Embriología', 'Endocrinología', 'Ecografía']) {
		await field.fill(name);
		await field.press('Enter');
	}
	const chip = control.locator('[data-tags-input-tag]').last();
	expect(await chip.evaluate((node) => node.getAnimations().length)).toBeGreaterThan(0);
	await expect.poll(() => control.evaluate((node) => (node as HTMLElement).style.height)).toBe('');
	expect((await control.boundingBox())!.height).toBeGreaterThan(low);
	await expect.poll(() => astray(page)).toBe(0);
});

test('a tag with no room left lands on the next line, and does not fly over the others', async ({
	page
}) => {
	await load(page);
	const field = page.getByRole('textbox', { name: 'Topics' });
	const chips = box(page, 'Topics').locator('[data-tags-input-tag]');
	// How far each new chip starts from its place, down the page.
	const drops: { wrapped: boolean; flies: boolean }[] = [];
	for (const name of ['Genética', 'Andrología', 'Embriología', 'Endocrinología', 'Ecografía']) {
		const line = await chips.last().evaluate((node) => (node as HTMLElement).offsetTop);
		const typed = await field.evaluate((node) => (node as HTMLElement).offsetTop);
		await field.fill(name);
		await field.press('Enter');
		await expect(chips.last()).toContainText(name);
		drops.push(
			await chips.last().evaluate(
				(node, [line, typed]) => ({
					wrapped: (node as HTMLElement).offsetTop > line + 4 && typed < line + 4,
					flies: node
						.getAnimations()
						.some((run) =>
							(run.effect as KeyframeEffect).getKeyframes().some((frame) => 'transform' in frame)
						)
				}),
				[line, typed]
			)
		);
		await page.waitForTimeout(500);
	}
	expect(drops.some((drop) => drop.wrapped)).toBe(true);
	expect(drops.filter((drop) => drop.wrapped && drop.flies)).toEqual([]);
});

test('the others slide into the place of a removed tag', async ({ page }) => {
	await load(page);
	const next = box(page, 'Topics').locator('[data-tags-input-tag]', { hasText: 'Ovodonación' });
	const before = (await next.boundingBox())!.x;
	await box(page, 'Topics').getByRole('button', { name: 'Remove FIV' }).click();
	// On its way, not there yet.
	expect(await next.evaluate((node) => node.getAnimations().length)).toBeGreaterThan(0);
	await expect(box(page, 'Topics').locator('[data-tags-input-tag]')).toHaveCount(1);
	await expect.poll(async () => (await next.boundingBox())!.x).toBeLessThan(before - 20);
	await expect.poll(() => astray(page)).toBe(0);
});

test('with less motion nothing travels', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await load(page);
	await box(page, 'Topics').getByRole('button', { name: 'Remove FIV' }).click();
	await expect(box(page, 'Topics').locator('[data-tags-input-tag]')).toHaveCount(1);
	expect(await astray(page)).toBe(0);
});

test('a full row opens no blank line, and words that do not fit take the next', async ({
	page
}) => {
	await load(page);
	const field = page.getByRole('textbox', { name: 'Topics' });
	const control = box(page, 'Topics');
	const last = control.locator('[data-tags-input-tag]').last();
	// Whatever the row has left, the empty field stays beside the last chip.
	for (const name of ['Genética', 'Andrología', 'Embriología', 'Endocrinología', 'Ecografía']) {
		await field.fill(name);
		await field.press('Enter');
		await expect
			.poll(async () => {
				const chip = (await last.boundingBox())!;
				const input = (await field.boundingBox())!;
				return Math.abs(input.y + input.height / 2 - (chip.y + chip.height / 2));
			})
			.toBeLessThan(3);
	}
	await field.pressSequentially('Histerosalpingografía con contraste');
	expect(await field.evaluate((node) => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(
		1
	);
});

test.describe('a chip that begins with an avatar', () => {
	for (const touch of [false, true])
		test(`shows it whole, the same room round it${touch ? ', on touch' : ''}`, async ({
			browser
		}) => {
			const context = await browser.newContext(
				touch ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : {}
			);
			const page = await context.newPage();
			await page.goto('/lab/new/tags-input');
			const chip = page.locator('[data-tags-input-tag]:has([data-avatar-root])').first();
			await chip.scrollIntoViewIfNeeded();
			const room = await chip.evaluate((tag) => {
				const outer = tag.getBoundingClientRect();
				const picture = tag.querySelector('[data-avatar-root]')!.getBoundingClientRect();
				// What clips is the truncating box round the text.
				const clip = tag.querySelector('[data-chip-text]')!.getBoundingClientRect();
				return {
					before: picture.left - outer.left,
					over: picture.top - outer.top,
					under: outer.bottom - picture.bottom,
					clipped: Math.max(clip.left - picture.left, clip.top - picture.top, 0),
					cut: Math.max(picture.bottom - clip.bottom, 0)
				};
			});
			const inset = touch ? 4 : 2;
			expect(room).toEqual({ before: inset, over: inset, under: inset, clipped: 0, cut: 0 });
			await context.close();
		});
});

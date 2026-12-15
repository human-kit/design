import { expect, test, type Locator, type Page } from '@playwright/test';

// A double click sends a transfer list's row to the other list, but only when both presses land
// on that row. A phone turns two quick taps within its double-tap slop (wider than a row) into a
// `dblclick` on the second, so a tap on one row and a quick tap on the next used to send the
// second row across instead of choosing it.

const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };

async function load(page: Page) {
	await page.goto('/lab/lists');
	await page.locator('main[data-hydrated]').waitFor();
	const transfer = page.getByTestId('transfer-list');
	await transfer.scrollIntoViewIfNeeded();
	return transfer;
}

/** The labels of the rows in each list, the left one first. */
async function rows(transfer: Locator) {
	const lists = transfer.getByRole('listbox');
	return [
		await lists.nth(0).getByRole('option').allTextContents(),
		await lists.nth(1).getByRole('option').allTextContents()
	].map((labels) => labels.map((label) => label.trim()));
}

const hidden = ['Date of birth', 'Doctor', 'Clinic', 'Insurer'];
const shown = ['Patient name', 'Cycle day'];

/**
 * What a device fires for a press on one row and a quick press on another: a press and a click on
 * each, then a `dblclick` on the second. Dispatched by hand, as the browser's own gesture
 * detection in the test's Chromium does not always pair two taps. The primitive pairs the presses
 * by their `pointerdown`, so each click comes after one, of the device's pointer type.
 */
async function doubleTap(
	first: Locator,
	second: Locator,
	pointerType: 'touch' | 'mouse' = 'touch'
) {
	const point = async (locator: Locator) => {
		const box = (await locator.boundingBox())!;
		return { clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
	};
	const a = await point(first);
	const b = await point(second);
	const press = { bubbles: true, isPrimary: true, pointerId: 1, pointerType };
	await first.evaluate(
		(node, { at, press }) => {
			node.dispatchEvent(new PointerEvent('pointerdown', { ...press, ...at }));
			node.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, ...at }));
		},
		{ at: a, press }
	);
	await second.evaluate(
		(node, { at, press }) => {
			node.dispatchEvent(new PointerEvent('pointerdown', { ...press, ...at }));
			node.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 2, ...at }));
			node.dispatchEvent(new MouseEvent('dblclick', { bubbles: true, detail: 2, ...at }));
		},
		{ at: b, press }
	);
}

test.describe('on a phone', () => {
	test.use(phone);

	test('a tap on a row and a quick tap on another chooses the second and moves nothing', async ({
		page
	}) => {
		const transfer = await load(page);
		const doctor = transfer.getByRole('option', { name: 'Doctor' });
		await transfer.getByRole('option', { name: 'Date of birth' }).tap();
		await doctor.tap();
		await expect(doctor).toHaveAttribute('aria-selected', 'true');
		expect(await rows(transfer)).toEqual([hidden, shown]);
	});

	test('the same, with the dblclick a phone fires on the second tap', async ({ page }) => {
		const transfer = await load(page);
		await doubleTap(
			transfer.getByRole('option', { name: 'Date of birth' }),
			transfer.getByRole('option', { name: 'Doctor' })
		);
		await page.waitForTimeout(100);
		expect(await rows(transfer)).toEqual([hidden, shown]);
	});

	test('a double tap on one row still sends it across', async ({ page }) => {
		const transfer = await load(page);
		const doctor = transfer.getByRole('option', { name: 'Doctor' });
		await doubleTap(doctor, doctor);
		await expect
			.poll(() => rows(transfer))
			.toEqual([hidden.filter((label) => label !== 'Doctor'), [...shown, 'Doctor']]);
	});

	test('two real taps on one row send it across', async ({ page }) => {
		const transfer = await load(page);
		const doctor = transfer.getByRole('option', { name: 'Doctor' });
		const box = (await doctor.boundingBox())!;
		const x = box.x + box.width / 2;
		const y = box.y + box.height / 2;
		await page.touchscreen.tap(x, y);
		await page.touchscreen.tap(x, y);
		// Where the browser pairs the taps it moves the row; where it does not, the row stays
		// chosen. Either way it is not another row that moves.
		const [left, right] = await rows(transfer);
		expect(right.filter((label) => !shown.includes(label))).toEqual(
			left.includes('Doctor') ? [] : ['Doctor']
		);
	});
});

test.describe('under a mouse', () => {
	test('a click on a row and a quick click on another chooses the second and moves nothing', async ({
		page
	}) => {
		const transfer = await load(page);
		const doctor = transfer.getByRole('option', { name: 'Doctor' });
		await transfer.getByRole('option', { name: 'Date of birth' }).click();
		await doctor.click({ delay: 0 });
		await expect(doctor).toHaveAttribute('aria-selected', 'true');
		expect(await rows(transfer)).toEqual([hidden, shown]);
	});

	test('a dblclick whose first click fell on another row moves nothing', async ({ page }) => {
		const transfer = await load(page);
		await doubleTap(
			transfer.getByRole('option', { name: 'Date of birth' }),
			transfer.getByRole('option', { name: 'Doctor' }),
			'mouse'
		);
		await page.waitForTimeout(100);
		expect(await rows(transfer)).toEqual([hidden, shown]);
	});

	test('a double click on one row sends it across', async ({ page }) => {
		const transfer = await load(page);
		await transfer.getByRole('option', { name: 'Doctor' }).dblclick();
		await expect
			.poll(() => rows(transfer))
			.toEqual([hidden.filter((label) => label !== 'Doctor'), [...shown, 'Doctor']]);
	});
});

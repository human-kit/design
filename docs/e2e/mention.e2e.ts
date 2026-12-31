import { expect, test, type Locator, type Page } from '@playwright/test';

// Mention: a trigger opens the suggestions at the caret, a pick inserts a token and the value
// keeps it in the markup, and the tokens' chips are drawn on a layer behind the field's text, at
// the exact place of their characters. Each test runs under a mouse at a desktop's width and on a
// touch phone, where the field and the rows grow.
//
// The chips are checked against an independent mirror: a box the test builds with every computed
// style of the field, at the field's place and scroll, whose text ranges give where the field
// draws each character. A chip's box reaches its padding past its characters on each side, so it
// is compared with that room taken off. What it paints is cut by a mask to the line less 2px above
// and below, so two lines' chips never touch: that is checked on the painted rectangles.

const configs = [
	{ name: 'mouse at 1280', use: { viewport: { width: 1280, height: 900 } } },
	{
		name: 'touch at 390',
		use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }
	}
] as const;

async function load(page: Page, query = '') {
	await page.goto(`/lab/mention${query}`);
	await page.locator('main[data-hydrated]').waitFor();
}

/** The rects of the text `[start, end)` of a field, read off a mirror of it. */
function mirrorRects(field: HTMLTextAreaElement | HTMLInputElement, start: number, end: number) {
	const css = getComputedStyle(field);
	const mirror = document.createElement('div');
	for (const property of css) mirror.style.setProperty(property, css.getPropertyValue(property));
	const rect = field.getBoundingClientRect();
	Object.assign(mirror.style, {
		position: 'fixed',
		left: `${rect.left}px`,
		top: `${rect.top}px`,
		margin: '0',
		width: `${rect.width}px`,
		height: `${rect.height}px`,
		overflow: 'hidden',
		visibility: 'hidden',
		whiteSpace: field instanceof HTMLInputElement ? 'pre' : 'pre-wrap',
		overflowWrap: field instanceof HTMLInputElement ? 'normal' : 'break-word'
	});
	// An input centres its one line in its box, whatever its line height: a line as tall as the
	// box, in a plain box, lands where the input draws it.
	if (field instanceof HTMLInputElement) {
		const inner = field.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
		mirror.style.lineHeight = `${inner}px`;
	}
	// A textarea's scrollbar takes its room from the text.
	const scrollbar = field.offsetWidth - field.clientWidth - parseFloat(css.borderLeftWidth) * 2;
	if (scrollbar > 0) {
		mirror.style.paddingRight = `${parseFloat(css.paddingRight) + scrollbar}px`;
	}
	const text = document.createTextNode(field.value);
	mirror.append(text);
	document.body.append(mirror);
	mirror.scrollTop = field.scrollTop;
	mirror.scrollLeft = field.scrollLeft;
	const range = document.createRange();
	range.setStart(text, start);
	range.setEnd(text, end);
	// One rect a line, as the chip's inline box has. A range gives a rect per run of text, thus
	// the runs of a line are joined, and the space a wrap leaves hanging at a line's end is left
	// out, as the chip's box ends at the last character too.
	const lines: { left: number; right: number; top: number; bottom: number }[] = [];
	for (const r of range.getClientRects()) {
		if (r.width < 0.5) continue;
		const line = lines.find((l) => Math.abs(l.top - r.top) < 2);
		if (line) {
			line.left = Math.min(line.left, r.left);
			line.right = Math.max(line.right, r.right);
		} else lines.push({ left: r.left, right: r.right, top: r.top, bottom: r.bottom });
	}
	mirror.remove();
	return lines;
}

/** Every chip of a field and its characters' rects in the mirror, for the chips in sight. */
async function chipsAgainstMirror(field: Locator) {
	return field.evaluate((element: HTMLTextAreaElement | HTMLInputElement, mirrorSource) => {
		const mirrorOf = new Function(`return (${mirrorSource})`)() as (
			field: HTMLTextAreaElement | HTMLInputElement,
			start: number,
			end: number
		) => { left: number; right: number; top: number; bottom: number }[];
		const layer = element.parentElement!.querySelector('[data-mention-highlight]')!;
		const box = element.getBoundingClientRect();
		const out = [];
		let from = 0;
		for (const chip of layer.querySelectorAll<HTMLElement>('[data-mention-token]')) {
			const text = chip.textContent ?? '';
			const start = element.value.indexOf(text, from);
			from = start + text.length;
			const pad = parseFloat(getComputedStyle(chip).paddingLeft);
			const chipRects = [...chip.getClientRects()].map((r) => ({
				left: r.left + pad,
				right: r.right - pad,
				top: r.top,
				bottom: r.bottom
			}));
			// Only the chips whole inside the field's box: the layer cuts the rest, as the field does.
			const inside = chipRects.every((r) => r.top >= box.top && r.bottom <= box.bottom);
			if (!inside) continue;
			out.push({ text, chip: chipRects, mirror: mirrorOf(element, start, start + text.length) });
		}
		return out;
	}, mirrorRects.toString());
}

/**
 * The rectangles a field's chips paint, one per line a token spans: the box's width, and its
 * height cut by the mask to the line less 2px above and below, centred on the box.
 */
async function paintedChips(field: Locator) {
	return field.evaluate((element) => {
		const layer = element.parentElement!.querySelector('[data-mention-highlight]')!;
		const out: { text: string; left: number; right: number; top: number; bottom: number }[] = [];
		for (const chip of layer.querySelectorAll<HTMLElement>('[data-mention-token]')) {
			const css = getComputedStyle(chip);
			const mask = css.maskImage || css.getPropertyValue('-webkit-mask-image');
			if (!mask || mask === 'none') throw new Error('a chip without its mask');
			const line = parseFloat(css.lineHeight);
			for (const r of chip.getClientRects()) {
				const height = Math.min(r.height, line - 4);
				const top = r.top + (r.height - height) / 2;
				out.push({
					text: chip.textContent ?? '',
					left: r.left,
					right: r.right,
					top,
					bottom: top + height
				});
			}
		}
		return out;
	});
}

/**
 * Checks the painted rectangles against the pixels: with the field's own text hidden, a column
 * down the middle of each chip is tinted from its top to its bottom and nowhere else near it.
 */
async function expectPainted(
	page: Page,
	field: Locator,
	chips: Awaited<ReturnType<typeof paintedChips>>
) {
	await field.evaluate((element) => {
		element.style.color = 'transparent';
		element.style.caretColor = 'transparent';
	});
	const box = (await field.boundingBox())!;
	const shot = await page.screenshot({ clip: box });
	await field.evaluate((element) => {
		element.style.color = '';
		element.style.caretColor = '';
	});
	const runs = await page.evaluate(
		async ({ png, box, chips }) => {
			const image = new Image();
			image.src = `data:image/png;base64,${png}`;
			await image.decode();
			const canvas = document.createElement('canvas');
			canvas.width = image.width;
			canvas.height = image.height;
			const context = canvas.getContext('2d')!;
			context.drawImage(image, 0, 0);
			const scale = image.width / box.width;
			const pixel = (x: number, y: number) => context.getImageData(x, y, 1, 1).data;
			const out = [];
			for (const chip of chips) {
				const x = Math.round(((chip.left + chip.right) / 2 - box.x) * scale);
				// The field's own fill, just left of the field's text.
				const ground = pixel(
					Math.round(2 * scale),
					Math.round(((chip.top + chip.bottom) / 2 - box.y) * scale)
				);
				const tinted = (y: number) => {
					const p = pixel(x, y);
					return (
						Math.abs(p[0] - ground[0]) + Math.abs(p[1] - ground[1]) + Math.abs(p[2] - ground[2]) >
						12
					);
				};
				// The tinted run through the chip's middle, grown up and down until the field's fill.
				const middle = Math.round(((chip.top + chip.bottom) / 2 - box.y) * scale);
				if (middle < 0 || middle >= image.height || !tinted(middle)) continue;
				let top = middle;
				let bottom = middle + 1;
				while (top > 0 && tinted(top - 1)) top--;
				while (bottom < image.height && tinted(bottom)) bottom++;
				out.push({
					text: chip.text,
					top: top / scale + box.y,
					bottom: bottom / scale + box.y,
					expected: [chip.top, chip.bottom]
				});
			}
			return out;
		},
		{ png: shot.toString('base64'), box, chips }
	);
	const inside = chips.filter((chip) => chip.top >= box.y && chip.bottom <= box.y + box.height);
	expect(runs.length, 'chips read off the pixels').toBeGreaterThanOrEqual(inside.length);
	for (const run of runs) {
		expect(Math.abs(run.top - run.expected[0]), `"${run.text}" painted top`).toBeLessThanOrEqual(1);
		expect(
			Math.abs(run.bottom - run.expected[1]),
			`"${run.text}" painted bottom`
		).toBeLessThanOrEqual(1);
	}
}

function expectApart(chips: Awaited<ReturnType<typeof paintedChips>>, where: string) {
	let stacked = 0;
	let side = 0;
	for (const [i, a] of chips.entries()) {
		for (const b of chips.slice(i + 1)) {
			const sameLine = Math.abs(a.top + a.bottom - b.top - b.bottom) / 2 < 1;
			if (sameLine) {
				side++;
				const gap = Math.max(b.left - a.right, a.left - b.right);
				expect(gap, `${where}: "${a.text}" and "${b.text}" side by side`).toBeGreaterThan(0.5);
				continue;
			}
			if (a.left >= b.right || b.left >= a.right) continue;
			stacked++;
			const gap = Math.max(b.top - a.bottom, a.top - b.bottom);
			expect(gap, `${where}: "${a.text}" over "${b.text}"`).toBeGreaterThanOrEqual(2);
		}
	}
	expect(stacked, `${where}: chips on adjacent lines`).toBeGreaterThan(0);
	expect(side, `${where}: chips on one line`).toBeGreaterThan(0);
}

function expectAligned(
	chips: Awaited<ReturnType<typeof chipsAgainstMirror>>,
	where: string,
	tolerance = 1
) {
	for (const { text, chip, mirror } of chips) {
		expect(chip.length, `${where}: "${text}" lines`).toBe(mirror.length);
		chip.forEach((rect, line) => {
			for (const side of ['left', 'right', 'top', 'bottom'] as const) {
				const off = Math.abs(rect[side] - mirror[line][side]);
				expect(
					off,
					`${where}: "${text}" line ${line + 1}, ${side} is ${off}px off`
				).toBeLessThanOrEqual(tolerance);
			}
		});
	}
}

for (const config of configs) {
	test.describe(config.name, () => {
		test.use(config.use);

		test('typing @ opens the suggestions at the caret', async ({ page }) => {
			await load(page);
			const field = page.getByRole('textbox', { name: 'Empty comment' });
			await field.click();
			await page.keyboard.type('Hola ');
			await expect(page.locator('[data-mention-popup]')).toHaveCount(0);
			await page.keyboard.type('@');
			const popup = page.locator('[data-mention-popup][data-state=open]');
			await expect(popup).toBeVisible();
			await expect(field).toHaveAttribute('aria-controls', /.+/);
			await expect(page.getByRole('option')).toHaveCount(4);

			// The panel stands under the line, its edge at the trigger character.
			const at = (await field.evaluate(
				(element: HTMLTextAreaElement, source) =>
					(new Function(`return (${source})`)() as typeof mirrorRects)(element, 5, 6)[0],
				mirrorRects.toString()
			))!;
			await expect.poll(async () => (await popup.boundingBox())!.y).toBeGreaterThan(at.top);
			const box = (await popup.boundingBox())!;
			expect(box.y).toBeLessThan(at.bottom + 16);
			expect(Math.abs(box.x - at.left), 'the panel starts at the @').toBeLessThanOrEqual(2);
			// Whole on the screen, a phone's included.
			const width = page.viewportSize()!.width;
			expect(box.x).toBeGreaterThanOrEqual(0);
			expect(box.x + box.width).toBeLessThanOrEqual(width);
		});

		test('the arrows and Enter insert a token, and the value keeps it in the markup', async ({
			page
		}) => {
			await load(page);
			const field = page.getByRole('textbox', { name: 'Empty comment' });
			await field.click();
			await page.keyboard.type('Hola @');
			const options = page.getByRole('option');
			await expect(options.first()).toHaveAttribute('data-focused', /.*/);
			await page.keyboard.press('ArrowDown');
			await expect(options.nth(1)).toHaveAttribute('data-focused', /.*/);
			await expect(field).toHaveAttribute(
				'aria-activedescendant',
				(await options.nth(1).getAttribute('id'))!
			);
			await page.keyboard.press('Enter');
			await expect(page.locator('[data-mention-popup]')).toHaveCount(0);
			await expect(field).toHaveValue('Hola @Martín Giménez ');
			await expect(page.getByTestId('empty-value')).toHaveText('Hola @[Martín Giménez](mgimenez) ');
			await expect(field.locator('xpath=..').locator('[data-mention-token]')).toHaveText([
				'@Martín Giménez'
			]);

			// The query filters, and a second trigger draws its own suggestions.
			await page.keyboard.type('#rel');
			await expect(options).toHaveText(['release']);
			await page.keyboard.press('Enter');
			await expect(page.getByTestId('empty-value')).toHaveText(
				'Hola @[Martín Giménez](mgimenez) #[release](release) '
			);
		});

		test('a press on a row inserts it and keeps the focus in the field', async ({ page }) => {
			await load(page);
			const field = page.getByRole('textbox', { name: 'Single line' });
			await field.click();
			await page.keyboard.type('@so');
			const option = page.getByRole('option', { name: /Sofía Pereyra/ });
			if (config.use.viewport.width < 768) await option.tap();
			else await option.click();
			await expect(page.getByTestId('single-value')).toHaveText('@[Sofía Pereyra](spereyra) ');
			await expect(field).toBeFocused();
		});

		test('an async search shows its loading line, then its rows, under the caret', async ({
			page
		}) => {
			await page.goto('/docs/components/mention');
			const field = page.locator('[data-mention-field][aria-label="Share with"]');
			// Hydrated (the layer has the field's size), then in the middle of the screen, with room under it.
			await expect(page.locator('[data-mention-highlight][style*=width]').first()).toBeAttached({
				timeout: 30_000
			});
			await field.evaluate((element) => element.scrollIntoView({ block: 'center' }));
			await field.click();
			await page.keyboard.type('@ca');
			const popup = page.locator('[data-mention-popup][data-state=open]');
			await expect(popup.locator('[data-mention-loading]')).toBeVisible();
			const below = async () => {
				const box = (await popup.boundingBox())!;
				const input = (await field.boundingBox())!;
				// Under the line of text: the panel's top past the middle of the one-line box.
				return (
					box.y > input.y + input.height / 2 &&
					(await popup.getAttribute('data-placement')) === 'bottom'
				);
			};
			await expect
				.poll(below, { message: 'the loading line opens under the line', timeout: 500 })
				.toBe(true);
			await expect(page.getByRole('option')).toHaveCount(2);
			await expect(popup.locator('[data-mention-loading]')).toHaveCount(0);
			expect(await below(), 'the rows stay under it').toBe(true);
			await page.keyboard.type('zz');
			await expect(popup.locator('[data-mention-empty]')).toHaveText(/Nobody called/);
		});

		test('Escape closes the suggestions and keeps the text', async ({ page }) => {
			await load(page);
			const field = page.getByRole('textbox', { name: 'Empty comment' });
			await field.click();
			await page.keyboard.type('@ma');
			await expect(page.locator('[data-mention-popup]')).toBeVisible();
			await page.keyboard.press('Escape');
			await expect(page.locator('[data-mention-popup]')).toHaveCount(0);
			await expect(field).toHaveValue('@ma');
			await expect(field).toBeFocused();
			// Closed for this mention: typing on does not open it again.
			await page.keyboard.type('r');
			await expect(page.locator('[data-mention-popup]')).toHaveCount(0);
		});

		test('Backspace selects a token whole, then deletes it', async ({ page }) => {
			await load(page);
			const field = page.getByRole('textbox', { name: 'Empty comment' });
			await field.click();
			await page.keyboard.type('Hola @');
			await page.keyboard.press('Enter');
			await expect(field).toHaveValue('Hola @Lucía Fernández ');
			const chip = field.locator('xpath=..').locator('[data-mention-token]');

			// The space after the token goes first, as any character.
			await page.keyboard.press('Backspace');
			await expect(field).toHaveValue('Hola @Lucía Fernández');
			await expect(chip).not.toHaveAttribute('data-selected');

			// Then the token is selected whole and drawn as picked, the native selection clear.
			await page.keyboard.press('Backspace');
			await expect(field).toHaveValue('Hola @Lucía Fernández');
			await expect(chip).toHaveAttribute('data-selected');
			expect(
				await field.evaluate((el: HTMLTextAreaElement) => [el.selectionStart, el.selectionEnd])
			).toEqual([5, 21]);
			const selection = await field.evaluate(
				(el) => getComputedStyle(el, '::selection').backgroundColor
			);
			expect(selection).toBe('rgba(0, 0, 0, 0)');

			// And the next Backspace deletes it, with its markup.
			await page.keyboard.press('Backspace');
			await expect(field).toHaveValue('Hola ');
			await expect(page.getByTestId('empty-value')).toHaveText('Hola ');
			await expect(chip).toHaveCount(0);
		});

		test('an IME composition reads no trigger until it ends', async ({ page }) => {
			await load(page);
			const field = page.getByRole('textbox', { name: 'Empty comment' });
			await field.click();
			await field.dispatchEvent('compositionstart', { data: '' });
			// The composed text lands while composing: an IME's input events say so.
			await field.evaluate((el: HTMLTextAreaElement) => {
				el.value = '＠';
				el.setSelectionRange(1, 1);
				el.dispatchEvent(
					new InputEvent('input', {
						bubbles: true,
						isComposing: true,
						data: '＠',
						inputType: 'insertCompositionText'
					})
				);
				el.value = '@';
				el.setSelectionRange(1, 1);
				el.dispatchEvent(
					new InputEvent('input', {
						bubbles: true,
						isComposing: true,
						data: '@',
						inputType: 'insertCompositionText'
					})
				);
			});
			await expect(page.locator('[data-mention-popup]')).toHaveCount(0);
			// A key during the composition belongs to the IME: it moves no row and inserts nothing.
			await page.keyboard.press('ArrowDown');
			await expect(field).toHaveValue('@');
			await field.dispatchEvent('compositionend', { data: '@' });
			await expect(page.locator('[data-mention-popup][data-state=open]')).toBeVisible();
			await page.keyboard.press('Enter');
			await expect(page.getByTestId('empty-value')).toHaveText('@[Lucía Fernández](lfernandez) ');
		});

		test('the chips sit on their characters, through wrapping and scrolling', async ({ page }) => {
			await load(page);
			const field = page.getByRole('textbox', { name: 'Filled comment' });
			const box = field.locator('xpath=..');
			await expect(box.locator('[data-mention-token]')).toHaveCount(5);

			// At several widths, so tokens wrap at different places: at least one breaks a line.
			let wrapped = 0;
			for (const width of [384, 331, 297, 266, 243, 222]) {
				await box.evaluate((element, w) => (element.style.width = `${w}px`), width);
				await page.evaluate(() => new Promise(requestAnimationFrame));
				await page.evaluate(() => new Promise(requestAnimationFrame));
				const chips = await chipsAgainstMirror(field);
				expect(chips.length).toBeGreaterThan(0);
				wrapped += chips.filter((chip) => chip.chip.length > 1).length;
				expectAligned(chips, `${width}px wide`);
			}
			expect(wrapped, 'a token that wraps was checked').toBeGreaterThan(0);

			// Scrolled to the end: the last token comes into sight and its chip with it.
			await field.evaluate((element) => (element.scrollTop = element.scrollHeight));
			await page.evaluate(() => new Promise(requestAnimationFrame));
			const chips = await chipsAgainstMirror(field);
			expect(chips.map((chip) => chip.text)).toContain('@Tomás Acosta');
			expectAligned(chips, 'scrolled to the end');

			// And halfway, where a line is cut at the top.
			await field.evaluate((element) => (element.scrollTop = element.scrollHeight / 3));
			await page.evaluate(() => new Promise(requestAnimationFrame));
			expectAligned(await chipsAgainstMirror(field), 'scrolled a third');
		});

		test('the chips of two lines keep a gap, and so do two on one line', async ({ page }) => {
			for (const size of ['sm', 'default', 'lg']) {
				await load(page, `?size=${size}`);
				const field = page.getByRole('textbox', { name: 'Dense comment' });
				await expect(field.locator('xpath=..').locator('[data-mention-token]')).toHaveCount(18);
				await field.evaluate((element) => element.scrollIntoView({ block: 'center' }));
				await page.evaluate(() => new Promise(requestAnimationFrame));
				const painted = await paintedChips(field);
				expectApart(painted, size);
				await expectPainted(page, field, painted);
				expectAligned(await chipsAgainstMirror(field), `${size}, dense`);
			}
		});

		test('the chips sit on their characters in every look', async ({ page }) => {
			for (const variant of ['default', 'filled', 'ghost', 'underline']) {
				await load(page, `?variant=${variant}`);
				const field = page.getByRole('textbox', { name: 'Filled comment' });
				await expect(field.locator('xpath=..').locator('[data-mention-token]')).toHaveCount(5);
				await page.evaluate(() => new Promise(requestAnimationFrame));
				expectAligned(await chipsAgainstMirror(field), variant);

				// A one-line field, scrolled sideways to its end.
				const single = page.getByRole('textbox', { name: 'Single line' });
				await single.click();
				await page.keyboard.type('A long line that runs past the end of the box, then @');
				await page.keyboard.press('Enter');
				await page.evaluate(() => new Promise(requestAnimationFrame));
				expectAligned(await chipsAgainstMirror(single), `${variant}, one line`);
			}
		});
	});
}

for (const config of configs) {
	test.describe(`${config.name}, the panel as it works`, () => {
		test.use(config.use);

		const open = '[data-mention-popup][data-state=open]';

		/** Puts a field's bottom `room` pixels above the screen's. */
		async function lower(field: Locator, room: number) {
			await field.evaluate((element, room) => {
				const bottom = element.getBoundingClientRect().bottom;
				window.scrollBy({ top: bottom - (innerHeight - room), behavior: 'instant' });
			}, room);
		}

		test('the rows stay in the panel while it fades out', async ({ page }) => {
			await load(page);
			await page.getByRole('textbox', { name: 'Empty comment' }).click();
			await page.keyboard.type('@');
			await expect(page.locator(open)).toBeVisible();
			// What the panel shows on each frame from the moment it starts to leave.
			await page.locator(open).evaluate((popup: HTMLElement) => {
				const seen: string[] = [];
				Object.assign(window, { seen });
				new MutationObserver((_, observer) => {
					if (popup.dataset.state !== 'closed') return;
					observer.disconnect();
					requestAnimationFrame(() => seen.push(popup.innerText));
				}).observe(popup, { attributes: true });
			});
			await page.keyboard.press('Escape');
			await expect(page.locator('[data-mention-popup]')).toHaveCount(0);
			const seen = await page.evaluate(() => (window as unknown as { seen: string[] }).seen);
			expect(seen[0]).toContain('Lucía Fernández');
			// The picture of the rows is not offered as options.
			await page.keyboard.press('Backspace');
			await page.keyboard.type('@');
			await expect(page.getByRole('option')).toHaveCount(4);
			await expect(page.locator('[data-mention-ghost]')).toHaveCount(0);
		});

		test('the panel keeps its side while the rows narrow and widen', async ({ page }) => {
			await load(page);
			const field = page.getByLabel('Single line');
			await lower(field, 90);
			await field.click();
			await page.keyboard.type('@');
			const popup = page.locator(open);
			const list = popup.getByRole('listbox');
			await expect(popup).toHaveAttribute('data-placement', 'top');
			await page.keyboard.type('so');
			await expect(popup.getByRole('option')).toHaveCount(1);
			await expect(popup).toHaveAttribute('data-placement', 'top');
			await page.keyboard.press('Backspace');
			await page.keyboard.press('Backspace');
			await expect(popup.getByRole('option')).toHaveCount(4);
			await expect(popup).toHaveAttribute('data-placement', 'top');
			// All four rows in sight, none squeezed out, and the field's box left clear.
			await expect
				.poll(() => list.evaluate((element) => element.scrollHeight - element.clientHeight))
				.toBe(0);
			const box = (await field.locator('xpath=..').boundingBox())!;
			await expect
				.poll(async () => {
					const panel = (await popup.boundingBox())!;
					return panel.y + panel.height;
				})
				.toBeLessThanOrEqual(box.y);
		});

		test('a new search keeps the rows in place, and a failed one draws no empty panel', async ({
			page
		}) => {
			await load(page);
			const field = page.getByLabel('Remote search');
			await field.click();
			await page.keyboard.type('@');
			const popup = page.locator(open);
			await expect(popup.locator('[data-mention-loading]')).toBeVisible();
			await expect(popup.getByRole('option')).toHaveCount(4);
			const first = (await popup.getByRole('option').first().boundingBox())!;
			await page.keyboard.type('a');
			await expect(popup).toHaveAttribute('data-loading', /.*/);
			await expect(popup.locator('[data-mention-loading]')).toBeHidden();
			expect((await popup.getByRole('option').first().boundingBox())!.y).toBeCloseTo(first.y, 0);
			await expect(popup).not.toHaveAttribute('data-loading', /.*/);

			await field.fill('');
			await page.keyboard.type('!');
			await expect(popup).toHaveAttribute('data-error', /.*/);
			await expect(popup).toBeHidden();
		});

		test('a pick at the end of a long line brings the name into sight', async ({ page }) => {
			await load(page);
			const field = page.getByLabel('Single line');
			await field.click();
			await page.keyboard.type('A long line that runs well past the end of its box, so @tom');
			await page.keyboard.press('Enter');
			await expect(field).toHaveValue(/@Tomás Acosta $/);
			await expect
				.poll(() =>
					field.evaluate(
						(element) => element.scrollWidth - element.clientWidth - element.scrollLeft
					)
				)
				.toBeLessThanOrEqual(1);
		});

		// Chrome 159 and Firefox leave an input's padding out of `clientWidth`, older ones count it.
		for (const padding of ['the browser’s way', 'left out'] as const) {
			test(`a pick in the middle of a long line scrolls no further than the caret, padding ${padding}`, async ({
				page
			}) => {
				if (padding === 'left out')
					await page.addInitScript(() => {
						Object.defineProperty(HTMLInputElement.prototype, 'clientWidth', {
							configurable: true,
							get(this: HTMLInputElement) {
								const css = getComputedStyle(this);
								return Math.round(
									this.offsetWidth -
										parseFloat(css.borderLeftWidth) -
										parseFloat(css.borderRightWidth) -
										parseFloat(css.paddingLeft) -
										parseFloat(css.paddingRight)
								);
							}
						});
					});
				await load(page);
				const field = page.getByLabel('Single line');
				await field.click();
				await field.fill('word '.repeat(40));
				/** How far the caret, or the character `at`, is short of the end of the line's room. */
				const room = (at?: number) =>
					field.evaluate((element: HTMLInputElement, at) => {
						const css = getComputedStyle(element);
						const context = document.createElement('canvas').getContext('2d')!;
						context.font = css.font;
						context.letterSpacing = css.letterSpacing;
						const width = context.measureText(
							element.value.slice(0, at ?? element.selectionStart!)
						).width;
						const inner =
							element.getBoundingClientRect().width -
							parseFloat(css.borderLeftWidth) -
							parseFloat(css.borderRightWidth) -
							parseFloat(css.paddingLeft) -
							parseFloat(css.paddingRight);
						return inner - (width - element.scrollLeft);
					}, at);
				// Close enough to the end that the query fits and the name does not.
				await field.evaluate((element) => (element.scrollLeft = 0));
				let at = 0;
				while ((await room(at + 5)) > 55) at += 5;
				await field.evaluate((element: HTMLInputElement, at) => {
					element.setSelectionRange(at, at);
					element.scrollLeft = 0;
				}, at);
				await page.keyboard.type('@tom');
				await expect(page.locator('[data-mention-popup][data-state=open]')).toBeVisible();
				expect(await field.evaluate((element) => element.scrollLeft)).toBe(0);
				await page.keyboard.press('Enter');
				await expect(field).toHaveValue(/@Tomás Acosta /);
				await expect.poll(() => field.evaluate((element) => element.scrollLeft)).toBeGreaterThan(0);
				const left = await room();
				expect(left, 'the caret is in sight').toBeGreaterThan(-1.5);
				expect(left, 'and no further in than it takes').toBeLessThan(4);
			});
		}
	});
}

test.describe('on a phone with the keyboard up', () => {
	test.use(configs[1].use);

	test('the suggestions open above the caret, clear of the keyboard', async ({ page }) => {
		await load(page);
		const field = page.getByRole('textbox', { name: 'Empty comment' });
		// The field low on the screen, just above where the keyboard will stand.
		await field.evaluate((element) => {
			const block = element.closest('main > div') as HTMLElement;
			block.style.marginTop = `${340 - element.getBoundingClientRect().top}px`;
		});
		const VISIBLE = 430;
		await page.evaluate((visible) => {
			const viewport = window.visualViewport!;
			Object.defineProperty(viewport, 'height', { configurable: true, get: () => visible });
			Object.defineProperty(viewport, 'offsetTop', { configurable: true, get: () => 0 });
		}, VISIBLE);
		await field.tap();
		await page.evaluate(() => window.visualViewport!.dispatchEvent(new Event('resize')));
		await page.keyboard.type('@');
		const popup = page.locator('[data-mention-popup][data-state=open]');
		await expect(popup).toBeVisible();
		await expect
			.poll(async () => {
				const box = (await popup.boundingBox())!;
				return box.y >= 0 && box.y + box.height <= VISIBLE;
			})
			.toBe(true);
		await expect(popup).toHaveAttribute('data-placement', 'top');
	});
});

test('the panel is frosted under the glass material, as the other floating panels', async ({
	page
}) => {
	await page.goto('/lab/mention');
	await expect(page.locator('main[data-hydrated]')).toBeAttached();
	await page.evaluate(() => (document.documentElement.dataset.material = 'glass'));
	await page.getByRole('textbox', { name: 'Empty comment' }).click();
	await page.keyboard.type('@');
	const panel = page
		.getByRole('listbox')
		.locator('xpath=ancestor-or-self::*[contains(@class,"glass")]');
	await expect(panel).toHaveCSS('backdrop-filter', /blur/);
});

test.describe('on a narrow phone', () => {
	test.use({ viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true });

	test('a long word in the empty line wraps inside the panel', async ({ page }) => {
		await load(page);
		await page.getByLabel('Long list').click();
		await page.keyboard.type(`@${'turno'.repeat(6)}`);
		const panel = page.locator('[data-mention-popup][data-state=open]');
		const empty = panel.locator('[data-mention-empty]');
		await expect(empty).toContainText('Nobody called');
		// All the words are in the line's own box, and the line is in the panel.
		const over = () =>
			empty.evaluate((line) => [
				line.scrollWidth - line.clientWidth,
				line.scrollHeight - line.clientHeight
			]);
		await expect.poll(over).toEqual([0, 0]);
		const line = (await empty.boundingBox())!;
		const box = (await panel.boundingBox())!;
		expect(line.y + line.height).toBeLessThanOrEqual(box.y + box.height);
	});

	test('a name in Latin script reads from its start on a right to left page', async ({ page }) => {
		await load(page);
		await page.evaluate(() => (document.documentElement.dir = 'rtl'));
		await page.getByLabel('Long list').click();
		await page.keyboard.type('@Mar');
		const panel = page.locator('[data-mention-popup][data-state=open]');
		const name = panel.getByText(/^María de los Ángeles/);
		// Its own direction: a cut name loses its end, not its start.
		await expect(name).toHaveCSS('direction', 'ltr');
		// And it stays at the start of its row, at the right.
		const row = panel.getByRole('option').first();
		const short = row.getByText(/^Martín Giménez/);
		await expect(short).toHaveCSS('direction', 'ltr');
		const box = (await row.boundingBox())!;
		const label = (await short.boundingBox())!;
		expect(box.x + box.width - (label.x + label.width)).toBeLessThan(16);
		// So does the second text of a row: it is cut, and at its end.
		const role = panel.getByRole('option', { name: /^Mar Rey/ }).getByText(/^Head of clinical/);
		await expect(role).toHaveCSS('direction', 'ltr');
		const { cut, start } = await role.evaluate((node) => {
			const range = document.createRange();
			range.selectNodeContents(node);
			return {
				cut: node.scrollWidth - node.clientWidth,
				start: range.getBoundingClientRect().left - node.getBoundingClientRect().left
			};
		});
		expect(cut).toBeGreaterThan(0);
		expect(start).toBeGreaterThan(-0.5);
	});
});

for (const config of configs) {
	test.describe(`${config.name}, before the script runs`, () => {
		test.use({ ...config.use, javaScriptEnabled: false });

		test('the server draws the chips on their characters', async ({ page }) => {
			await page.goto('/lab/mention');
			for (const kind of ['line', 'comment']) {
				for (const size of ['sm', 'default', 'lg']) {
					for (const look of ['default', 'underline']) {
						const name = `Served ${kind} ${size} ${look}`;
						const field = page.getByRole('textbox', { name, exact: true });
						const layer = field.locator('xpath=..').locator('[data-mention-highlight]');
						await expect(layer).toBeVisible();
						await expect(layer.locator('[data-mention-token]')).toHaveCount(2);
						const chips = await chipsAgainstMirror(field);
						expect(chips.length, name).toBe(2);
						expectAligned(chips, name);
					}
				}
			}
		});
	});
}

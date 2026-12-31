import { expect, test, type Locator, type Page, type Route } from '@playwright/test';

// Composer: the toolbar and the Markdown shortcuts format the text, a mention puts a chip that
// the value keeps, a paste keeps only what the schema knows, an image uploads into a tile that
// can be removed, the configured key sends, undo and redo walk the history, and an IME's Enter
// never sends. Each test runs under a mouse at a desktop's width and on a touch phone.

const configs = [
	{ name: 'mouse at 1280', use: { viewport: { width: 1280, height: 900 } } },
	{
		name: 'touch at 390',
		use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }
	}
] as const;

const PNG = Buffer.from(
	'iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAEklEQVR4nGP4z8CAFWEXHbQKADY/D/H+LsLdAAAAAElFTkSuQmCC',
	'base64'
);

async function load(page: Page, query = '') {
	await page.goto(`/lab/composer${query}`);
	await page.locator('main[data-hydrated]').waitFor();
}

/** The editable text of a composer, by its name. */
const textbox = (page: Page, name: string) => page.getByRole('textbox', { name, exact: true });

/** The toolbar of the composer that holds the text. */
const toolbarOf = (field: Locator) =>
	field.locator('xpath=ancestor::*[@data-composer-root][1]').getByRole('toolbar');

async function focusEnd(page: Page, field: Locator) {
	await field.click();
	await page.keyboard.press('ControlOrMeta+End');
}

/** What the link editor's highlight paints, as text. */
const painted = (page: Page) =>
	page.evaluate(() => [...(CSS.highlights.get('human-kit-composer-link') ?? [])].map(String));

/**
 * Types a line and selects "turnos" in it by key, as the editor's own selection. From the end, by
 * arrows alone: `Home` leaves the caret where it is on the Linux runner.
 */
async function selectTurnos(page: Page, field: Locator) {
	await field.click();
	await page.keyboard.type('See the turnos for Monday');
	for (let i = 0; i < ' for Monday'.length; i++) await page.keyboard.press('ArrowLeft');
	for (let i = 0; i < 'turnos'.length; i++) await page.keyboard.press('Shift+ArrowLeft');
	await expect.poll(() => page.evaluate(() => getSelection()!.toString())).toBe('turnos');
}

/** The room the frame leaves around the boxes inside it, in pixels, as the theme resolves it. */
const insetOf = (root: Locator) =>
	root.evaluate((element) => {
		const probe = document.createElement('div');
		probe.style.width = 'var(--composer-inset)';
		element.append(probe);
		const width = probe.getBoundingClientRect().width;
		probe.remove();
		return width;
	});

for (const config of configs) {
	test.describe(config.name, () => {
		test.use(config.use);

		test('the toolbar makes bold, italic and a list, and says which are on', async ({ page }) => {
			await load(page);
			const field = textbox(page, 'Comment');
			const toolbar = toolbarOf(field);
			await focusEnd(page, field);
			await page.keyboard.type('Turnos del lunes');
			await page.keyboard.press('ControlOrMeta+a');
			const bold = toolbar.getByRole('button', { name: 'Bold' });
			const italic = toolbar.getByRole('button', { name: 'Italic' });
			await bold.click();
			await italic.click();
			await expect(bold).toHaveAttribute('aria-pressed', 'true');
			await expect(italic).toHaveAttribute('aria-pressed', 'true');
			await expect(field.locator('strong em, em strong')).toHaveText('Turnos del lunes');
			// A list wraps the block at the caret.
			await page.keyboard.press('End');
			await toolbar.getByRole('button', { name: 'Bulleted list' }).click();
			await expect(toolbar.getByRole('button', { name: 'Bulleted list' })).toHaveAttribute(
				'aria-pressed',
				'true'
			);
			await expect(page.getByTestId('comment-markdown')).toHaveText('- ***Turnos del lunes***');
		});

		test('the Markdown shortcuts make marks, lists, quotes and code', async ({ page }) => {
			await load(page);
			const field = textbox(page, 'Comment');
			await focusEnd(page, field);
			await page.keyboard.type('**negrita** y *cursiva*');
			await expect(field.locator('strong')).toHaveText('negrita');
			await expect(field.locator('em')).toHaveText('cursiva');
			await page.keyboard.press('Enter');
			await page.keyboard.type('- uno');
			await expect(field.locator('ul > li')).toHaveText('uno');
			await page.keyboard.press('Enter');
			await page.keyboard.press('Enter');
			await page.keyboard.type('1. primero');
			await expect(field.locator('ol > li')).toHaveText('primero');
			await page.keyboard.press('Enter');
			await page.keyboard.press('Enter');
			await page.keyboard.type('> una cita');
			await expect(field.locator('blockquote')).toHaveText('una cita');
			await page.keyboard.press('Enter');
			await page.keyboard.press('Enter');
			await page.keyboard.type('```');
			await page.keyboard.type('pnpm build');
			await expect(field.locator('pre')).toHaveText('pnpm build');
			await expect(page.getByTestId('comment-markdown')).toContainText('**negrita** y *cursiva*');
			await expect(page.getByTestId('comment-markdown')).toContainText('1. primero');
		});

		test('a mention puts a chip with the Mention token look, and the value keeps it', async ({
			page
		}) => {
			await load(page);
			const field = textbox(page, 'Message');
			await field.click();
			await page.keyboard.type('Hola @Luc');
			const popup = page.locator('[data-mention-popup][data-state=open]');
			await expect(popup).toBeVisible();
			await page.keyboard.press('Enter');
			const chip = field.locator('[data-mention-token][data-id=lfernandez]');
			await expect(chip).toHaveText('@Lucía Fernández');
			await expect(chip).toHaveAttribute('contenteditable', 'false');
			// The Mention's own token: the primary tint, masked to the line less 2px a side.
			const look = await chip.evaluate((element) => {
				const css = getComputedStyle(element);
				return { bg: css.backgroundColor, mask: css.maskImage || css.webkitMaskImage };
			});
			expect(look.bg).not.toBe('rgba(0, 0, 0, 0)');
			expect(look.mask).toContain('radial-gradient');
			await expect(page.getByTestId('chat-markdown')).toHaveText(
				'Hola @[Lucía Fernández](lfernandez)'
			);
			// A tag takes its trigger's tone, a colour of its own.
			await page.keyboard.type('#rel');
			await page.keyboard.press('Enter');
			const tag = field.locator('[data-mention-token][data-trigger="#"]');
			await expect(tag).toHaveClass(/bg-tone-green-line/);
			await expect(chip).toHaveClass(/bg-primary-line/);
		});

		test('a paste of HTML keeps only what the schema knows', async ({ page }) => {
			await load(page);
			const field = textbox(page, 'Comment');
			await focusEnd(page, field);
			await field.evaluate((element) => {
				const data = new DataTransfer();
				data.setData(
					'text/html',
					'<p class="x" style="color:red">Hola <b>fuerte</b> <span style="font-style:italic">suave</span>' +
						'<script>window.pwned = 1</script><a href="javascript:window.pwned=2">mal</a> ' +
						'<a href="https://human-kit.com" onclick="window.pwned=3">bien</a>' +
						'<img src="x" onerror="window.pwned=4"></p><table><tr><td>celda</td></tr></table>'
				);
				data.setData('text/plain', 'Hola fuerte');
				element.dispatchEvent(
					new ClipboardEvent('paste', { clipboardData: data, bubbles: true, cancelable: true })
				);
			});
			await expect(field.locator('strong')).toHaveText('fuerte');
			await expect(field.locator('em')).toHaveText('suave');
			await expect(field.locator('a')).toHaveCount(1);
			await expect(field.locator('a')).toHaveAttribute('href', 'https://human-kit.com');
			await expect(
				field.locator('script, table, [style*="color"], [onclick], [onerror]')
			).toHaveCount(0);
			await expect(field).toContainText('celda');
			expect(await page.evaluate(() => (window as { pwned?: number }).pwned)).toBeUndefined();
		});

		test('an image shows as a tile while it uploads, and its cross removes it', async ({
			page
		}) => {
			await load(page, '?upload=hold');
			const field = textbox(page, 'Message');
			const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
			const chooser = page.waitForEvent('filechooser');
			await root.getByRole('button', { name: 'Attach images' }).click();
			await (
				await chooser
			).setFiles([
				{ name: 'estudio-ecografia-2026-semana-12.png', mimeType: 'image/png', buffer: PNG },
				{ name: 'receta.png', mimeType: 'image/png', buffer: PNG }
			]);
			const list = root.getByRole('list', { name: 'Attachments' });
			const tiles = list.getByRole('listitem');
			await expect(tiles).toHaveCount(2);
			const first = tiles.first();
			await expect(first.locator('img')).toBeVisible();
			// A file sits the frame's inset from its edge, as the buttons do.
			const rootBox = (await root.boundingBox())!;
			expect((await first.boundingBox())!.x - rootBox.x).toBe(await insetOf(root));
			await expect(first.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42');
			// The name is cut in the middle: its end and extension stay in sight.
			await expect(first.locator('span[title] > [aria-hidden=true]')).toContainText('12.png');
			// Waiting on a file, the send button waits too.
			await expect(root.getByRole('button', { name: 'Send' })).toHaveAttribute(
				'aria-disabled',
				'true'
			);
			await first.getByRole('button', { name: /^Remove estudio/ }).click();
			await expect(tiles).toHaveCount(1);
			await page.evaluate(() =>
				(window as unknown as { finishUploads: () => void }).finishUploads()
			);
			await expect(tiles.first().getByRole('progressbar')).toHaveCount(0);
			await expect(tiles.first()).toContainText(/\d+ B/);
			await expect(root.getByRole('button', { name: 'Send' })).not.toHaveAttribute(
				'aria-disabled',
				'true'
			);
		});

		const rootOf = (field: Locator) => field.locator('xpath=ancestor::*[@data-composer-root][1]');
		const sendKey = config.name.startsWith('touch') ? 'ControlOrMeta+Enter' : 'Enter';
		const png = (name: string) => ({ name, mimeType: 'image/png', buffer: PNG });

		async function attach(page: Page, root: Locator, ...names: string[]) {
			const chooser = page.waitForEvent('filechooser');
			await root.getByRole('button', { name: 'Attach images' }).click();
			await (await chooser).setFiles(names.map(png));
		}

		async function press(page: Page, x: number, y: number) {
			if (config.name.startsWith('touch')) await page.touchscreen.tap(x, y);
			else await page.mouse.click(x, y);
		}

		test('a blank message does not send, by the button or the key', async ({ page }) => {
			await load(page);
			const field = textbox(page, 'Message');
			const send = rootOf(field).getByRole('button', { name: 'Send' });
			await field.click();
			await page.keyboard.type('   ');
			await page.keyboard.press('Shift+Enter');
			await page.keyboard.type('  ');
			await expect(send).toHaveAttribute('aria-disabled', 'true');
			await page.keyboard.press(sendKey);
			await expect(page.getByTestId('submits')).toHaveText('0');
			await page.keyboard.type('Hola');
			await expect(send).not.toHaveAttribute('aria-disabled', 'true');
		});

		test('while a file uploads, Enter keeps the text and the file, and says why', async ({
			page
		}) => {
			await load(page, '?upload=hold');
			const field = textbox(page, 'Message');
			const root = rootOf(field);
			await field.click();
			await page.keyboard.type('La receta');
			await attach(page, root, 'receta.png');
			const note = root.getByRole('status');
			await expect(note).toHaveText('You can send once the upload finishes.');
			await field.click();
			await page.keyboard.press(sendKey);
			await expect(page.getByTestId('submits')).toHaveText('0');
			await expect(field).toHaveText('La receta');
			await expect(root.getByRole('listitem')).toHaveCount(1);
			await page.evaluate(() =>
				(window as unknown as { finishUploads: () => void }).finishUploads()
			);
			await expect(note).toHaveText('');
			await field.click();
			await page.keyboard.press(sendKey);
			await expect(page.getByTestId('submits')).toHaveText('1');
		});

		test('a failed file blocks sending until it is retried', async ({ page }) => {
			await load(page, '?upload=fail');
			const field = textbox(page, 'Message');
			const root = rootOf(field);
			const send = root.getByRole('button', { name: 'Send' });
			await field.click();
			await page.keyboard.type('Los estudios');
			await attach(page, root, 'estudios.png');
			const note = root.getByRole('status');
			await expect(note).toHaveText('Retry or remove the failed file to send.');
			await expect(send).toHaveAttribute('aria-disabled', 'true');
			await expect(send).toHaveAccessibleDescription('Retry or remove the failed file to send.');
			await field.click();
			await page.keyboard.press(sendKey);
			await expect(page.getByTestId('submits')).toHaveText('0');
			await expect(field).toHaveText('Los estudios');
			// By the keyboard: the retry leaves, and the focus stays on the file.
			await root.getByRole('button', { name: 'Retry estudios.png' }).focus();
			await page.keyboard.press('Enter');
			await expect(root.getByRole('button', { name: 'Remove estudios.png' })).toBeFocused();
			await expect(send).not.toHaveAttribute('aria-disabled', 'true');
			await expect(note).toHaveText('');
		});

		test('an inline upload that fails can be retried or removed without the files part', async ({
			page
		}) => {
			await load(page, '?inline&upload=fail');
			const field = textbox(page, 'Message');
			const root = rootOf(field);
			const send = root.getByRole('button', { name: 'Send' });
			const list = root.getByRole('list', { name: 'Attachments' });
			await field.click();
			await page.keyboard.type('El estudio');
			await expect(list).toHaveCount(0);

			await attach(page, root, 'a.png');
			await expect(send).toHaveAttribute('aria-disabled', 'true');
			await root.getByRole('button', { name: 'Remove a.png' }).click();
			await expect(list).toHaveCount(0);
			await expect(send).not.toHaveAttribute('aria-disabled', 'true');

			await attach(page, root, 'b.png');
			await root.getByRole('button', { name: 'Retry b.png' }).click();
			await expect(field.locator('img:not(.ProseMirror-separator)')).toHaveCount(1);
			await expect(list).toHaveCount(0);
			await expect(send).not.toHaveAttribute('aria-disabled', 'true');
		});

		test('removing files by key moves the focus to the next, then to the text', async ({
			page
		}) => {
			await load(page);
			const field = textbox(page, 'Message');
			const root = rootOf(field);
			await attach(page, root, 'a.png', 'b.png');
			await root.getByRole('button', { name: 'Remove a.png' }).focus();
			await page.keyboard.press('Enter');
			await expect(root.getByRole('button', { name: 'Remove b.png' })).toBeFocused();
			await page.keyboard.press('Enter');
			await expect(field).toBeFocused();
		});

		test('a file that the composer does not take is named on screen', async ({ page }) => {
			// With the files part, and without it.
			for (const query of ['', '?inline']) {
				await load(page, query);
				const field = textbox(page, 'Message');
				const root = rootOf(field);
				await root.locator('[data-composer-bar]').evaluate((element) => {
					const data = new DataTransfer();
					data.items.add(new File(['x'], 'informe.pdf', { type: 'application/pdf' }));
					const init = { dataTransfer: data, bubbles: true, cancelable: true };
					element.dispatchEvent(new DragEvent('drop', init));
				});
				const refused = root.locator('[data-composer-refused]');
				await expect(refused).toContainText('informe.pdf');
				await expect(refused).toBeVisible();
				await expect(root.getByRole('listitem')).toHaveCount(0);
				await field.click();
				await page.keyboard.type('Hola');
				await expect(refused).toHaveCount(0);
			}
		});

		test('a file dropped on the bar or on the files is attached', async ({ page }) => {
			await load(page);
			const root = rootOf(textbox(page, 'Message'));
			for (const [index, selector] of [
				'[data-composer-bar]',
				'[data-composer-attachments]'
			].entries()) {
				const prevented = await root.locator(selector).evaluate((element) => {
					const data = new DataTransfer();
					data.items.add(new File(['x'], 'nota.png', { type: 'image/png' }));
					const init = { dataTransfer: data, bubbles: true, cancelable: true };
					const over = new DragEvent('dragover', init);
					const drop = new DragEvent('drop', init);
					element.dispatchEvent(over);
					element.dispatchEvent(drop);
					return [over.defaultPrevented, drop.defaultPrevented];
				});
				expect(prevented).toEqual([true, true]);
				await expect(root.getByRole('listitem')).toHaveCount(index + 1);
			}
		});

		test('a press on a gap of the box leaves the focus in the text', async ({ page }) => {
			await load(page);
			const field = textbox(page, 'Message');
			const root = rootOf(field);
			await attach(page, root, 'a.png');
			await field.click();
			const bar = (await root.locator('[data-composer-bar]').boundingBox())!;
			const tile = (await root.getByRole('listitem').boundingBox())!;
			const gaps = [[tile.x + tile.width / 2, tile.y + tile.height / 2]];
			// A finger beside a button is taken as a press on it: the bar's padding is a mouse's gap.
			if (!config.name.startsWith('touch')) gaps.push([bar.x + bar.width / 2, bar.y + 1]);
			for (const [x, y] of gaps) {
				await press(page, x, y);
				await page.waitForTimeout(50);
				await expect(field).toBeFocused();
			}
		});

		test('rows with more than fits fade at the cut side and take the wheel', async ({ page }) => {
			await load(page);
			await page.setViewportSize({ width: 320, height: 800 });
			const field = textbox(page, 'Message');
			const root = rootOf(field);
			await attach(page, root, 'a.png', 'b.png', 'c.png');
			const rows = [root.getByRole('list', { name: 'Attachments' }), root.getByRole('toolbar')];
			for (const row of rows) {
				await expect(row).toHaveAttribute('data-cut-end', '');
				await expect(row).not.toHaveAttribute('data-cut-start', '');
				if (config.name.startsWith('touch')) await row.evaluate((node) => (node.scrollLeft = 60));
				else {
					await row.hover();
					await page.mouse.wheel(0, 100);
				}
				await expect(row).toHaveAttribute('data-cut-start', '');
			}
		});

		test('a long placeholder stays on one line', async ({ page }) => {
			await load(page);
			const line = textbox(page, 'Message').locator('p');
			await line.evaluate((p) =>
				p.setAttribute('data-placeholder', 'Contale al equipo cómo salió el turno '.repeat(6))
			);
			const style = await line.evaluate((p) => {
				const css = getComputedStyle(p, '::before');
				return [css.position, css.whiteSpace, css.textOverflow];
			});
			expect(style).toEqual(['absolute', 'nowrap', 'ellipsis']);
		});

		test('a bare domain is linked with https, and other addresses are left alone', async ({
			page
		}) => {
			await load(page);
			const field = textbox(page, 'Comment');
			await focusEnd(page, field);
			const link = toolbarOf(field).getByRole('button', { name: 'Link' });
			const address = page.getByRole('textbox', { name: 'Link address' });
			for (const [typed, saved] of [
				['human-kit.com', 'https://human-kit.com'],
				['www.clinica.com.ar/turnos?dia=lunes', 'https://www.clinica.com.ar/turnos?dia=lunes'],
				['/turnos', '/turnos'],
				['./guia', './guia'],
				['guia.pdf', 'guia.pdf'],
				['#horarios', '#horarios'],
				['mailto:hola@human-kit.com', 'mailto:hola@human-kit.com']
			]) {
				await page.keyboard.press('ControlOrMeta+a');
				await page.keyboard.type('turnos');
				await page.keyboard.press('ControlOrMeta+a');
				await link.click();
				await address.fill(typed);
				await page.keyboard.press('Enter');
				await expect(field.locator('a')).toHaveAttribute('href', saved);
				await page.keyboard.press('ControlOrMeta+a');
				await page.keyboard.press('Backspace');
			}
			await page.keyboard.type('turnos');
			await page.keyboard.press('ControlOrMeta+a');
			await link.click();
			await address.fill('javascript:alert(1)');
			await page.keyboard.press('Enter');
			await expect(address).toHaveAttribute('aria-invalid', 'true');
			await expect(field.locator('a')).toHaveCount(0);
		});

		test('a code block keeps room beside its code', async ({ page }) => {
			await load(page);
			const code = textbox(page, 'Rich comment').locator('pre');
			await expect(code).toHaveCSS(
				'padding-left',
				config.name.startsWith('touch') ? '12px' : '8px'
			);
		});

		test('Enter sends the chat, Shift+Enter breaks the line, and the box empties', async ({
			page
		}) => {
			await load(page);
			const field = textbox(page, 'Message');
			await field.click();
			// An on-screen keyboard gives its keys no `code`: the primitive tells it from a real one by that,
			// so under touch the text goes in with no key of its own.
			const write = (text: string) =>
				config.name.startsWith('touch') ? page.keyboard.insertText(text) : page.keyboard.type(text);
			await write('Primera línea');
			await page.keyboard.press('Shift+Enter');
			await write('segunda');
			await expect(page.getByTestId('submits')).toHaveText('0');
			if (config.name.startsWith('touch')) {
				// A phone's keyboard has no Shift+Enter: Enter starts a line, and the button sends.
				const cdp = await page.context().newCDPSession(page);
				const enter = { key: 'Enter', windowsVirtualKeyCode: 13, text: '\r' };
				await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', ...enter });
				await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', ...enter });
				await write('tercera');
				// Shift+Enter and the on-screen Enter each start a paragraph.
				await expect(field.locator('p')).toHaveText(['Primera línea', 'segunda', 'tercera']);
				await expect(page.getByTestId('submits')).toHaveText('0');
				await field
					.locator('xpath=ancestor::*[@data-composer-root][1]')
					.getByRole('button', { name: 'Send' })
					.tap();
			} else await page.keyboard.press('Enter');
			await expect(page.getByTestId('submits')).toHaveText('1');
			await expect(page.getByTestId('sent')).toContainText('Primera línea');
			await expect(page.getByTestId('sent')).toContainText('segunda');
			await expect(field).toHaveAttribute('data-empty', 'true');
		});

		test('mod+Enter sends the comment, and Enter starts a new line', async ({ page }) => {
			await load(page);
			const field = textbox(page, 'Comment');
			await focusEnd(page, field);
			await page.keyboard.type('Uno');
			await page.keyboard.press('Enter');
			await page.keyboard.type('Dos');
			await expect(field.locator('p')).toHaveCount(2);
			await expect(page.getByTestId('comment-submits')).toHaveText('0');
			await page.keyboard.press('ControlOrMeta+Enter');
			await expect(page.getByTestId('comment-submits')).toHaveText('1');
		});

		test('undo and redo walk the history, by key and by the toolbar', async ({ page }) => {
			await load(page);
			const field = textbox(page, 'Comment');
			const toolbar = toolbarOf(field);
			await focusEnd(page, field);
			await page.keyboard.type('Borrador');
			await expect(field).toHaveText('Borrador');
			await page.keyboard.press('ControlOrMeta+z');
			await expect(field).toHaveText('');
			await page.keyboard.press('ControlOrMeta+Shift+z');
			await expect(field).toHaveText('Borrador');
			await toolbar.getByRole('button', { name: 'Undo' }).click();
			await expect(field).toHaveText('');
			await toolbar.getByRole('button', { name: 'Redo' }).click();
			await expect(field).toHaveText('Borrador');
		});

		test('an IME composition lands whole, and its Enter does not send', async ({ page }) => {
			await load(page);
			const field = textbox(page, 'Message');
			await field.click();
			const cdp = await page.context().newCDPSession(page);
			await cdp.send('Input.imeSetComposition', {
				text: 'にほん',
				selectionStart: 3,
				selectionEnd: 3
			});
			// The Enter that picks the candidate belongs to the IME.
			await field.dispatchEvent('keydown', { key: 'Enter', keyCode: 229, isComposing: true });
			await cdp.send('Input.insertText', { text: '日本' });
			await expect(field).toHaveText('日本');
			await expect(page.getByTestId('submits')).toHaveText('0');
			// On a phone Enter starts a line: the key that sends there is a hardware keyboard's.
			await page.keyboard.press(config.name.startsWith('touch') ? 'ControlOrMeta+Enter' : 'Enter');
			await expect(page.getByTestId('submits')).toHaveText('1');
			await expect(page.getByTestId('sent')).toHaveText('日本');
		});

		test('with everything selected, the link button links the text and nothing else', async ({
			page
		}) => {
			await load(page);
			const field = textbox(page, 'Rich comment');
			const toolbar = toolbarOf(field);
			await field.click();
			await page.keyboard.press('ControlOrMeta+a');
			const link = toolbar.getByRole('button', { name: 'Link' });
			await expect(link).not.toHaveAttribute('aria-disabled', 'true');
			await link.click();
			await page
				.getByRole('textbox', { name: 'Link address' })
				.fill('https://human-kit.com/turnos');
			await page.keyboard.press('Enter');
			const linked = field.locator('a[href="https://human-kit.com/turnos"]');
			await expect(linked.filter({ hasText: 'release' })).toHaveCount(1);
			await expect(field.locator('li a').first()).toHaveAttribute(
				'href',
				'https://human-kit.com/turnos'
			);
			// The image, the chips, the inline code and the code block stay as they were.
			await expect(field.locator('img:not(.ProseMirror-separator)')).toHaveCount(1);
			await expect(field.locator('[data-mention-token]')).toHaveCount(3);
			await expect(
				field.locator(
					'a img, a [data-mention-token], [data-mention-token] a, a code, code a, pre a'
				)
			).toHaveCount(0);
		});

		test('the link editor takes the place of its row, on the toolbar scale and concentric', async ({
			page
		}) => {
			// A chat's toolbar in its bar and above its text, and a comment's toolbar on its own.
			for (const [query, name] of [
				['', 'Message'],
				['?toolbar=top', 'Message'],
				['', 'Rich comment']
			]) {
				await load(page, query);
				const field = textbox(page, name);
				const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
				const bold = root.getByRole('button', { name: 'Bold', exact: true });
				const send = root.getByRole('button', { name: 'Send' });
				await field.click();
				// Some text, all selected: the link button is on wherever the click put the caret.
				await page.keyboard.press('ControlOrMeta+End');
				await page.keyboard.type('Hola');
				await page.keyboard.press('ControlOrMeta+a');

				const box = (locator: Locator) =>
					locator.evaluate((element) => {
						const { x, y, width, height } = element.getBoundingClientRect();
						return { x, y, width, height };
					});
				const radius = (locator: Locator) =>
					locator.evaluate((element) => parseFloat(getComputedStyle(element).borderTopLeftRadius));
				const [frame, text, button, icon] = await Promise.all([
					box(root),
					box(field),
					box(bold),
					box(bold.locator('svg'))
				]);

				await root.getByRole('button', { name: 'Link', exact: true }).click();
				const row = root.getByRole('group', { name: 'Link' });
				const address = row.getByRole('textbox', { name: 'Link address' });
				await expect(address).toBeFocused();
				await expect(bold).toBeHidden();
				// The bar goes whole, its send button too; under a toolbar of its own, the bar stays.
				if (name === 'Message' && !query) await expect(send).toBeHidden();
				// A long address scrolls in the field: the row keeps its size.
				await address.fill(`https://human-kit.com/${'a-very-long-path/'.repeat(12)}`);
				// Let the swap end before measuring.
				await page.waitForTimeout(300);

				// Nothing moved, and the row is inside the frame: no panel over the composer.
				expect(await box(root)).toEqual(frame);
				expect(await box(field)).toEqual(text);
				await expect(page.getByRole('dialog')).toHaveCount(0);
				const rowBox = await box(row);
				expect(rowBox.x).toBeGreaterThanOrEqual(frame.x - 0.5);
				expect(rowBox.x + rowBox.width).toBeLessThanOrEqual(frame.x + frame.width + 0.5);
				expect(rowBox.y).toBeGreaterThanOrEqual(frame.y - 0.5);
				expect(rowBox.y + rowBox.height).toBeLessThanOrEqual(frame.y + frame.height + 0.5);

				// Its buttons and its address are the toolbar buttons' size, a field's button: the
				// control height less 4px, 22 under a mouse and 36 on touch.
				expect(button.height).toBeCloseTo(config.name.startsWith('touch') ? 36 : 22, 0);
				expect((await box(address)).height).toBeCloseTo(button.height, 0);
				const inset = await insetOf(root);
				const outer = await radius(root);
				for (const label of ['Save', 'Close']) {
					const target = row.getByRole('button', { name: label });
					const measured = await box(target);
					expect(measured.width).toBeCloseTo(button.width, 0);
					expect(measured.height).toBeCloseTo(button.height, 0);
					expect(Math.abs((await radius(target)) - (outer - inset))).toBeLessThanOrEqual(0.5);
				}
				// The link's glyph stands where the first icon stood.
				expect((await box(row.locator('svg').first())).x).toBeCloseTo(icon.x, 0);
				// The frame shows the focus: the address draws no ring and no box of its own.
				await expect(address).toHaveCSS('box-shadow', 'none');
				await expect(address).toHaveCSS('outline-style', 'none');
				await expect(address).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');

				await page.keyboard.press('Escape');
				await expect(address).toBeHidden();
				await expect(bold).toBeVisible();
			}
		});

		test('the link editor closes as the focus leaves it, and opens with mod+K', async ({
			page
		}) => {
			await load(page, '?toolbar=top');
			const field = textbox(page, 'Message');
			const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
			const address = page.getByRole('textbox', { name: 'Link address' });
			await field.click();
			await page.keyboard.type('Hola');
			await page.keyboard.press('ControlOrMeta+k');
			await expect(address).toBeFocused();
			// Its cross hands the text its focus back.
			await root.getByRole('button', { name: 'Close' }).click();
			await expect(address).toBeHidden();
			await expect(field).toBeFocused();
			// Tab past its last button leaves it.
			await page.keyboard.press('ControlOrMeta+k');
			await expect(address).toBeFocused();
			await page.keyboard.press('Tab');
			await page.keyboard.press('Tab');
			await expect(root.getByRole('button', { name: 'Close' })).toBeFocused();
			await page.keyboard.press('Tab');
			await expect(address).toBeHidden();
			// A press in another composer keeps the focus where it went.
			await page.keyboard.press('Escape');
			await field.click();
			await page.keyboard.press('ControlOrMeta+k');
			await expect(address).toBeFocused();
			const comment = textbox(page, 'Comment');
			await comment.click();
			await expect(address).toBeHidden();
			await expect(comment).toBeFocused();
			// The send button keeps the focus where it is as it is pressed: the editor still closes.
			await field.click();
			await page.keyboard.press('ControlOrMeta+k');
			await expect(address).toBeFocused();
			await root.getByRole('button', { name: 'Send' }).click();
			await expect(address).toBeHidden();
			await expect(field).toBeFocused();
			await expect(page.getByTestId('submits')).toHaveText('1');
		});

		test('the text being linked stays painted while the address is typed', async ({ page }) => {
			await load(page);
			const field = textbox(page, 'Message');
			const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
			const link = root.getByRole('button', { name: 'Link', exact: true });
			const address = page.getByRole('textbox', { name: 'Link address' });
			const markdown = page.getByTestId('chat-markdown');
			await selectTurnos(page, field);
			const written = await markdown.textContent();
			expect(await painted(page)).toEqual([]);

			// A new link: the selection, painted as one, over a document that does not change.
			await link.click();
			await address.pressSequentially('https://human-kit.com/turnos');
			expect(await painted(page)).toEqual(['turnos']);
			const paint = await field.evaluate(
				(element) =>
					getComputedStyle(element.querySelector('p')!, '::highlight(human-kit-composer-link)')
						.backgroundColor
			);
			expect(paint).not.toBe('rgba(0, 0, 0, 0)');
			await expect(markdown).toHaveText(written!);
			// Closed, the highlight goes and the selection is back where it was.
			await page.keyboard.press('Escape');
			await expect.poll(() => painted(page)).toEqual([]);
			expect(await page.evaluate(() => getSelection()!.toString())).toBe('turnos');

			await link.click();
			await address.fill('https://human-kit.com/turnos');
			await page.keyboard.press('Enter');
			await expect.poll(() => painted(page)).toEqual([]);
			await expect(markdown).toContainText('[turnos](https://human-kit.com/turnos)');

			// In a link, with no selection, the whole link is painted.
			await page.keyboard.press('ArrowRight');
			for (let i = 0; i < 4; i++) await page.keyboard.press('ArrowLeft');
			await expect(link).toHaveAttribute('data-linked', 'true');
			await link.click();
			await expect(address).toBeFocused();
			expect(await painted(page)).toEqual(['turnos']);
			// The press elsewhere that closes the editor takes the highlight with it.
			await textbox(page, 'Comment').click();
			await expect.poll(() => painted(page)).toEqual([]);
			// Neither showing nor hiding it is an edit: one undo takes the link back off.
			await field.click();
			await page.keyboard.press('ControlOrMeta+z');
			await expect(markdown).toHaveText(written!);
		});

		test('a long address fades where it is cut, and never at an end it has not passed', async ({
			page
		}) => {
			await load(page);
			const field = textbox(page, 'Message');
			const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
			await field.click();
			await root.getByRole('button', { name: 'Link', exact: true }).click();
			const address = page.getByRole('textbox', { name: 'Link address' });
			const cut = () =>
				address.evaluate((element) => [
					element.hasAttribute('data-cut-start'),
					element.hasAttribute('data-cut-end')
				]);
			await expect.poll(cut).toEqual([false, false]);
			await address.pressSequentially(`https://human-kit.com/${'turnos/'.repeat(16)}`);
			await expect.poll(cut).toEqual([true, false]);
			await page.keyboard.press('Home');
			await expect.poll(cut).toEqual([false, true]);
			await expect(address).not.toHaveCSS('mask-image', 'none');
			// Walking right, the text moves on before the caret reaches the fade.
			for (let i = 0; i < 40; i++) await page.keyboard.press('ArrowRight');
			await expect
				.poll(() =>
					address.evaluate((element: HTMLInputElement) => {
						const style = getComputedStyle(element);
						const context = document.createElement('canvas').getContext('2d')!;
						context.font = style.font;
						context.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
						const text = element.value.slice(0, element.selectionStart!);
						const caret =
							parseFloat(style.paddingLeft) + context.measureText(text).width - element.scrollLeft;
						return caret >= 19 && caret <= element.clientWidth - 19;
					})
				)
				.toBe(true);
		});

		test('a link button outside a bar and a toolbar opens a row of its own', async ({ page }) => {
			await load(page, '?toolbar=loose');
			const field = textbox(page, 'Message');
			const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
			const link = root.getByRole('button', { name: 'Link', exact: true });
			const row = root.getByRole('group', { name: 'Link' });
			const address = page.getByRole('textbox', { name: 'Link address' });
			await selectTurnos(page, field);
			const box = (locator: Locator) =>
				locator.evaluate((element) => {
					const { x, y, width, height } = element.getBoundingClientRect();
					return { x, y, width, height };
				});
			const inset = await insetOf(root);
			const [frame, button] = await Promise.all([box(root), box(link)]);
			// Straight under the composer, it keeps the room of every button from the frame.
			expect(button.x - frame.x).toBeCloseTo(inset, 0);

			await link.click();
			await expect(address).toBeFocused();
			await expect(link).toHaveAttribute('aria-expanded', 'true');
			expect(await painted(page)).toEqual(['turnos']);
			// The composer grows by one row, at its foot, and nothing is covered.
			await expect
				.poll(async () => (await box(root)).height)
				.toBeCloseTo(frame.height + button.height + 2 * inset, 0);
			const rowBox = await box(row);
			const bar = await box(root.locator('[data-composer-bar]'));
			expect(rowBox.y).toBeGreaterThanOrEqual(bar.y + bar.height - 0.5);
			expect(rowBox.x + rowBox.width).toBeLessThanOrEqual(frame.x + frame.width + 0.5);
			const close = await box(row.getByRole('button', { name: 'Close' }));
			expect(close.height).toBeCloseTo(button.height, 0);

			// A second press on the button closes it, and the row leaves no room behind.
			await link.click();
			await expect(address).toBeHidden();
			await expect(field).toBeFocused();
			await expect.poll(async () => (await box(root)).height).toBeCloseTo(frame.height, 0);

			await link.click();
			await address.fill('https://human-kit.com/turnos');
			await page.keyboard.press('Enter');
			await expect(field.locator('a[href="https://human-kit.com/turnos"]')).toHaveText('turnos');
			await expect(field).toBeFocused();
			await expect.poll(async () => (await box(root)).height).toBeCloseTo(frame.height, 0);
		});

		test('in the link editor Enter saves, Escape closes, and the focus goes back to the text', async ({
			page
		}) => {
			await load(page);
			const field = textbox(page, 'Rich comment');
			const link = toolbarOf(field).getByRole('button', { name: 'Link' });
			await field.click();
			await page.keyboard.press('ControlOrMeta+a');
			await link.click();
			const address = page.getByRole('textbox', { name: 'Link address' });
			await address.fill('javascript:alert(1)');
			await page.keyboard.press('Enter');
			// An unsafe address is refused: the panel stays open and the field says so.
			await expect(address).toHaveAttribute('aria-invalid', 'true');
			await address.fill('https://human-kit.com/a');
			await expect(address).not.toHaveAttribute('aria-invalid', 'true');
			await page.keyboard.press('Enter');
			await expect(address).toBeHidden();
			await expect(field).toBeFocused();
			await expect(field.locator('a[href="https://human-kit.com/a"]').first()).toBeAttached();
			// In a link the editor can remove it, and Escape leaves it as it was.
			await field.locator('a[href="https://human-kit.com/a"]').first().click();
			await link.click();
			await expect(page.getByRole('button', { name: 'Remove link' })).toBeVisible();
			await page.keyboard.press('Escape');
			await expect(address).toBeHidden();
			await expect(field).toBeFocused();
			await expect(field.locator('a[href="https://human-kit.com/a"]').first()).toBeAttached();
			const links = field.locator('a[href="https://human-kit.com/a"]');
			const before = await links.count();
			await links.first().click();
			await link.click();
			await page.getByRole('button', { name: 'Remove link' }).click();
			await expect(links).toHaveCount(before - 1);
			await expect(field).toBeFocused();
		});

		test('the toolbar is one tab stop, the arrows move in it, and it never wraps', async ({
			page
		}) => {
			await load(page);
			const field = textbox(page, 'Comment');
			const toolbar = toolbarOf(field);
			const buttons = toolbar.locator('button');
			await expect(buttons.first()).toHaveAttribute('tabindex', '0');
			await expect(buttons.nth(1)).toHaveAttribute('tabindex', '-1');
			await buttons.first().focus();
			await page.keyboard.press('ArrowRight');
			await expect(buttons.nth(1)).toBeFocused();
			await page.keyboard.press('End');
			await expect(buttons.last()).toBeFocused();
			// One row, as tall as a button and its inset: past its width, it scrolls.
			const heights = await toolbar.evaluate((element) => ({
				row: element.getBoundingClientRect().height,
				button: element.querySelector('button')!.getBoundingClientRect().height
			}));
			const inset = await insetOf(field.locator('xpath=ancestor::*[@data-composer-root][1]'));
			expect(heights.row).toBeLessThanOrEqual(heights.button + 2 * inset + 0.5);
		});
	});
}

test.describe('on a phone with the keyboard up', () => {
	test.use(configs[1].use);

	test('the docked chat rides up above the keyboard', async ({ page }) => {
		await load(page, '?docked');
		const field = textbox(page, 'Message');
		const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
		const VISIBLE = 430;
		await field.tap();
		await page.evaluate((visible) => {
			const viewport = window.visualViewport!;
			Object.defineProperty(viewport, 'height', { configurable: true, get: () => visible });
			Object.defineProperty(viewport, 'offsetTop', { configurable: true, get: () => 0 });
			viewport.dispatchEvent(new Event('resize'));
		}, VISIBLE);
		await expect
			.poll(async () => {
				const box = (await root.boundingBox())!;
				return box.y >= 0 && box.y + box.height <= VISIBLE;
			})
			.toBe(true);
		// The link's address takes the focus from the text: the composer stays up.
		await root.getByRole('button', { name: 'Link', exact: true }).tap();
		await expect(page.getByRole('textbox', { name: 'Link address' })).toBeFocused();
		await page.waitForTimeout(100);
		const linking = (await root.boundingBox())!;
		expect(linking.y + linking.height).toBeLessThanOrEqual(VISIBLE);
		await root.getByRole('button', { name: 'Close' }).tap();
		await expect(field).toBeFocused();
		// The thread gives up its room: its last message stays in view, above the composer.
		const last = (await page.getByText('they are in the deck').boundingBox())!;
		expect(last.y + last.height).toBeLessThanOrEqual((await root.boundingBox())!.y);
		expect(last.y).toBeGreaterThanOrEqual(0);
		// A long message scrolls inside the box rather than climbing behind the top of the screen.
		for (let line = 0; line < 14; line++) {
			await page.keyboard.type(`Línea ${line + 1}`);
			await page.keyboard.press('Shift+Enter');
		}
		const box = (await root.boundingBox())!;
		expect(box.y).toBeGreaterThanOrEqual(0);
		expect(box.y + box.height).toBeLessThanOrEqual(VISIBLE + 1);
		// The keyboard down, the composer is back at the foot of the screen.
		await page.evaluate(() => {
			const viewport = window.visualViewport!;
			Object.defineProperty(viewport, 'height', { configurable: true, get: () => 844 });
			viewport.dispatchEvent(new Event('resize'));
		});
		await expect
			.poll(async () =>
				Math.round((await root.boundingBox())!.y + (await root.boundingBox())!.height)
			)
			.toBeGreaterThan(780);
	});
});

// The send button stands where the toolbar's buttons do: the same box and the same corner, at every
// size, with the toolbar in the bar or above the text, under a mouse and on touch. The primary
// button paints an edge outside its box and a fall under it, which here made it two pixels taller
// and wider than its neighbours and left it a pixel from the frame: at rest it paints only inside.
test.describe('the send button against the toolbar buttons', () => {
	for (const config of configs) {
		test.describe(config.name, () => {
			test.use(config.use);
			for (const toolbar of ['bottom', 'top'] as const) {
				for (const size of ['sm', 'default', 'lg'] as const) {
					test(`toolbar ${toolbar}, ${size}: same box and corner, painted inside`, async ({
						page
					}) => {
						await load(page, `?size=${size}&toolbar=${toolbar}`);
						const field = textbox(page, 'Message');
						const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
						const send = root.getByRole('button', { name: 'Send' });
						const attach = root.getByRole('button', { name: 'Attach images' });
						const bold = root.getByRole('button', { name: 'Bold', exact: true });

						const measure = (button: Locator) =>
							button.evaluate((element) => {
								const box = element.getBoundingClientRect();
								const style = getComputedStyle(element);
								// The layers of the shadow, split at the commas outside a parenthesis.
								const layers: string[] = [];
								let depth = 0;
								let from = 0;
								const text = style.boxShadow === 'none' ? '' : style.boxShadow;
								for (let i = 0; i <= text.length; i++) {
									const char = text[i];
									if (char === '(') depth++;
									else if (char === ')') depth--;
									else if ((char === ',' && depth === 0) || i === text.length) {
										layers.push(text.slice(from, i).trim());
										from = i + 1;
									}
								}
								// A layer outside the box that reaches past it and whose colour shows.
								const outside = layers.filter((layer) => {
									if (!layer || layer.includes('inset')) return false;
									const lengths = [...layer.matchAll(/-?[\d.]+px/g)].map((part) =>
										parseFloat(part[0])
									);
									const [x, y, blur, spread] = lengths;
									const clear =
										/^rgba\(0, 0, 0, 0\)|\/ 0\)/.test(layer) || layer.startsWith('transparent');
									return !clear && (x || y || blur || spread);
								});
								return {
									width: box.width,
									height: box.height,
									radius: style.borderTopLeftRadius,
									outside
								};
							});

						// Empty, the button waits; with text it is live. Neither paints outside its box.
						for (const text of ['', 'Hola']) {
							if (text) {
								await focusEnd(page, field);
								await page.keyboard.type(text);
							}
							const [a, b, c] = [await measure(send), await measure(attach), await measure(bold)];
							expect(a.width).toBe(b.width);
							expect(a.height).toBe(b.height);
							expect(a.radius).toBe(b.radius);
							expect(a.width).toBe(c.width);
							expect(a.height).toBe(c.height);
							expect(a.outside).toEqual([]);
						}

						// It sits the frame's inset from the frame, as the toolbar's buttons do.
						const bar = root.locator('[data-composer-bar]');
						const barBox = (await bar.boundingBox())!;
						const sendBox = (await send.boundingBox())!;
						expect(barBox.height - sendBox.height).toBe(2 * (await insetOf(root)));
					});
				}
			}
		});
	}
});

test.describe('server rendering', () => {
	// The bar is balanced: the send button, filled, shows the room it sits in, so that room has to be
	// the same on every side. Its gap to the frame is the same at the right as at the bottom, the first
	// button of the toolbar starts that far from the left edge and, in a toolbar above the text, from
	// the top, and the buttons' corners run parallel to the frame's (its radius less that room). The
	// first icon starts about where the text does. An underline has no frame: the buttons start where
	// its line does, and the send button stands on the line, that room above it.
	test.describe('the bar is balanced around the send button', () => {
		for (const config of configs) {
			test.describe(config.name, () => {
				test.use(config.use);
				for (const variant of ['default', 'filled', 'ghost', 'underline'] as const) {
					for (const toolbar of ['bottom', 'top'] as const) {
						for (const size of ['sm', 'default', 'lg'] as const) {
							test(`${variant}, toolbar ${toolbar}, ${size}`, async ({ page }) => {
								await load(page, `?variant=${variant}&size=${size}&toolbar=${toolbar}`);
								const field = textbox(page, 'Message');
								const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
								const inset = await insetOf(root);
								expect(inset).toBe(4);
								const m = await root.evaluate((element) => {
									const box = element.getBoundingClientRect();
									const rect = (target: Element | null) => target!.getBoundingClientRect();
									const send = [...element.querySelectorAll('button')].find(
										(button) => button.getAttribute('aria-label') === 'Send'
									)!;
									const first = element.querySelector('[role=toolbar] button')!;
									const content = element.querySelector('[contenteditable]')!;
									const text =
										rect(content).left + parseFloat(getComputedStyle(content).paddingLeft);
									const sendBox = rect(send);
									return {
										right: box.right - sendBox.right,
										bottom: box.bottom - sendBox.bottom,
										left: rect(first).left - box.left,
										top: rect(first).top - box.top,
										icon: rect(first.querySelector('svg')).left - text,
										radius: parseFloat(getComputedStyle(send).borderTopLeftRadius),
										frame: parseFloat(getComputedStyle(element).borderTopLeftRadius)
									};
								});
								const underline = variant === 'underline';
								// The line takes 1px under the bar.
								expect(m.bottom).toBe(inset + (underline ? 1 : 0));
								expect(m.right).toBe(underline ? 0 : inset);
								expect(m.left).toBe(underline ? 0 : inset);
								if (toolbar === 'top') expect(m.top).toBe(inset);
								if (!underline) {
									expect(m.right).toBe(m.bottom);
									expect(Math.abs(m.radius - (m.frame - inset))).toBeLessThanOrEqual(0.5);
									// The first icon starts within 3px of the text, whichever the size.
									expect(Math.abs(m.icon)).toBeLessThanOrEqual(3);
								}
							});
						}
					}
				}
			});
		}
	});

	test('the value is drawn on the server and the editor takes it over without a shift', async ({
		browser
	}) => {
		const off = await browser.newContext({ javaScriptEnabled: false });
		const still = await off.newPage();
		await still.goto('/lab/composer');
		const serverField = still.getByRole('textbox', { name: 'Rich comment' });
		// Editable from the server; a disabled one is not.
		await expect(serverField).toHaveAttribute('contenteditable', 'true');
		await expect(still.getByRole('textbox', { name: 'Disabled comment' })).not.toHaveAttribute(
			'contenteditable'
		);
		await expect(serverField.locator('strong').first()).toHaveText('release');
		const serverChip = serverField.locator('[data-mention-token][data-id=lfernandez]');
		await expect(serverChip).toHaveClass(/bg-primary-line/);
		const before = (await serverField.boundingBox())!;
		const chipBefore = (await serverChip.boundingBox())!;
		await off.close();

		const on = await browser.newContext();
		const page = await on.newPage();
		const errors: string[] = [];
		page.on('console', (message) => {
			if (message.type() === 'error' || /hydration/i.test(message.text())) {
				errors.push(message.text());
			}
		});
		page.on('pageerror', (error) => errors.push(error.message));
		await load(page);
		const field = textbox(page, 'Rich comment');
		const after = (await field.boundingBox())!;
		const chipAfter = (await field
			.locator('[data-mention-token][data-id=lfernandez]')
			.boundingBox())!;
		for (const side of ['x', 'y', 'width', 'height'] as const) {
			expect(Math.abs(after[side] - before[side]), `box ${side}`).toBeLessThanOrEqual(1);
			expect(Math.abs(chipAfter[side] - chipBefore[side]), `chip ${side}`).toBeLessThanOrEqual(1);
		}
		expect(errors).toEqual([]);
		await on.close();
	});

	test('the text typed before the editor mounts is kept, as a change that undo takes back', async ({
		page
	}) => {
		// Every script waits: the page is the server's markup alone until they are let through.
		let released = false;
		const held: Route[] = [];
		await page.route('**/*', (route) => {
			if (released || route.request().resourceType() !== 'script') return route.continue();
			held.push(route);
		});
		await page.goto('/lab/composer', { waitUntil: 'commit' });
		const field = textbox(page, 'Comment');
		await expect(field).toHaveAttribute('contenteditable', 'true');
		await field.click();
		await page.keyboard.type('Llego a las nueve');
		await expect(field).toHaveText('Llego a las nueve');
		await expect(page.locator('main[data-hydrated]')).toHaveCount(0);

		released = true;
		await Promise.all(held.map((route) => route.continue()));
		await page.locator('main[data-hydrated]').waitFor();
		await expect(field).toHaveText('Llego a las nueve');
		// It reached the bound value through `onValueChange`, and the focus never left.
		await expect(page.getByTestId('comment-markdown')).toHaveText('Llego a las nueve');
		await expect(field).toBeFocused();
		await page.keyboard.press('ControlOrMeta+z');
		await expect(field).toHaveText('');
		await page.keyboard.press('ControlOrMeta+Shift+z');
		await expect(field).toHaveText('Llego a las nueve');
		// The caret is at its end.
		await page.keyboard.type(', en punto');
		await expect(field).toHaveText('Llego a las nueve, en punto');
		await expect(page.getByTestId('comment-markdown')).toHaveText('Llego a las nueve, en punto');
	});
});

test.describe('a value bound to a plain $state', () => {
	// Svelte warns in the console when a proxy is compared with what it wraps: the editor's own
	// document against the bound copy. The warning only exists in the dev server.
	for (const path of ['/lab/composer', '/docs/components/composer']) {
		test(`${path} edits without a proxy equality warning`, async ({ page }) => {
			const warnings: string[] = [];
			page.on('console', (message) => {
				if (/state_proxy_equality_mismatch/.test(message.text())) warnings.push(message.text());
			});
			await page.goto(path);
			await page.locator('[data-hydrated]').first().waitFor({ state: 'attached' });
			// The lab binds its comment box, the docs their Markdown demo.
			const name = path.startsWith('/lab') ? 'Comment' : 'Rich text';
			const field = textbox(page, name);
			await focusEnd(page, field);
			await page.keyboard.type(' **Turnos** de Rosario');
			await expect(field.locator('strong').last()).toHaveText('Turnos');
			await page.keyboard.press('ControlOrMeta+a');
			await toolbarOf(field).getByRole('button', { name: 'Strikethrough' }).click();
			await expect(field.locator('s').first()).toBeVisible();
			await page.keyboard.press('ControlOrMeta+z');
			expect(warnings).toEqual([]);
		});
	}
});

// A key of an input method composition belongs to the input method: no handler of the composer
// acts on it. `keyCode` 229 alone is what Safari gives for the key that ends a composition.
for (const [sign, composing] of [
	['isComposing', { isComposing: true }],
	['keyCode 229', { keyCode: 229 }]
] as const) {
	/** Opens the link editor on the whole text of a chat, with an address typed in it. */
	async function editLink(page: Page) {
		await load(page);
		const field = textbox(page, 'Message');
		await field.click();
		await page.keyboard.type('Hola');
		await page.keyboard.press('ControlOrMeta+a');
		const root = field.locator('xpath=ancestor::*[@data-composer-root][1]');
		await root.getByRole('button', { name: 'Link', exact: true }).click();
		const row = root.getByRole('group', { name: 'Link' });
		const address = row.getByRole('textbox', { name: 'Link address' });
		await address.fill('human-kit.com');
		return { field, row, address };
	}

	test(`Escape of a composition leaves the link editor open (${sign})`, async ({ page }) => {
		const { row, address } = await editLink(page);
		await address.dispatchEvent('keydown', { key: 'Escape', code: 'Escape', ...composing });
		await expect(row).toHaveAttribute('data-open', 'true');
		await address.press('Escape');
		await expect(row).toBeHidden();
	});

	test(`Enter of a composition does not save the link (${sign})`, async ({ page }) => {
		const { field, row, address } = await editLink(page);
		await address.dispatchEvent('keydown', { key: 'Enter', code: 'Enter', ...composing });
		await expect(row).toHaveAttribute('data-open', 'true');
		await expect(field.locator('a')).toHaveCount(0);
		await address.press('Enter');
		await expect(field.locator('a')).toHaveAttribute('href', 'https://human-kit.com');
	});

	test(`Mod+K of a composition does not open the link editor (${sign})`, async ({ page }) => {
		await load(page);
		const field = textbox(page, 'Message');
		await field.click();
		await page.keyboard.type('Hola');
		const address = page.getByRole('textbox', { name: 'Link address' });
		const key = { key: 'k', code: 'KeyK', ctrlKey: true, bubbles: true, cancelable: true };
		await field.dispatchEvent('keydown', { ...key, ...composing });
		// Two frames: the row opens with the next one.
		await page.evaluate(
			() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
		);
		await expect(address).toBeHidden();
		await field.dispatchEvent('keydown', key);
		await expect(address).toBeFocused();
	});
}

import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Locator, type Page, type Route } from '@playwright/test';

// The production build, on a desktop and on a phone: every page loads without an error and
// hydrates, and a control on a few of them answers a tap or a click. A page whose scripts throw
// on load still renders from the server, so it looks right and nothing in it works.

const registryDir = join(import.meta.dirname, '..', 'static', 'r');
const components = readdirSync(registryDir)
	.filter((file) => file.endsWith('.json') && file !== 'index.json')
	.map((file) => JSON.parse(readFileSync(join(registryDir, file), 'utf8')))
	// An internal item comes with the components that use it, and has no page.
	.filter((item) => item.type === 'registry:ui' && !item.internal)
	.map((item) => item.name as string)
	.sort();

const pages = [
	'/',
	'/docs/installation',
	'/docs/theming',
	'/docs/touch',
	'/docs/labels',
	...components.map((name) => `/docs/components/${name}`)
];

/** Opens a page and returns its errors: thrown, rejected or logged, until it has hydrated. */
async function open(page: Page, path: string) {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`));
	page.on('console', (message) => {
		if (message.type() === 'error') errors.push(`console: ${message.text()}`);
	});
	await page.goto(path);
	await page
		.locator('html[data-hydrated]')
		.waitFor({ timeout: 15_000 })
		.catch(() => {});
	await page.waitForLoadState('networkidle');
	return errors;
}

/**
 * A tap where a touch device has one, a click elsewhere, at the middle of the control: on a
 * phone a label stretches over its row, so the tap lands on whatever is drawn there, as a
 * finger's would.
 */
async function press(page: Page, target: Locator) {
	// A block far from view is skipped by the browser until it scrolls in (`deferOffscreen`), so
	// the page may still settle under the control: bring it in again until it stops moving.
	let box: Awaited<ReturnType<Locator['boundingBox']>> = null;
	for (let tries = 0; tries < 20; tries++) {
		await target.scrollIntoViewIfNeeded();
		const next = await target.boundingBox();
		const still = box && next && box.x === next.x && box.y === next.y;
		box = next;
		if (still) break;
		await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done(null))));
	}
	if (!box) throw new Error('The control is not drawn');
	const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];
	if (test.info().project.name === 'phone') await page.touchscreen.tap(x, y);
	else await page.mouse.click(x, y);
}

test('the pages cover the guides and every component', async ({ request }) => {
	const sitemap = await (await request.get('/sitemap.xml')).text();
	const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
		(match) => new URL(match[1]).pathname
	);
	expect(pages.toSorted()).toEqual(listed.toSorted());
});

for (const path of pages) {
	test(`${path} loads without an error and hydrates`, async ({ page }) => {
		const errors = await open(page, path);
		expect(errors).toEqual([]);
		await expect(page.locator('html')).toHaveAttribute('data-hydrated', '');
	});
}

test('the package manager tabs of the installation switch', async ({ page }) => {
	expect(await open(page, '/docs/installation')).toEqual([]);
	const npm = page.locator('[data-pm-tab="npm"]').first();
	await press(page, npm);
	await expect(page.locator('html')).toHaveAttribute('data-pm', 'npm');
	await expect(npm).toHaveAttribute('aria-selected', 'true');
});

test('a tab of the landing plate filters its table', async ({ page }) => {
	expect(await open(page, '/')).toEqual([]);
	const plate = page.locator('#plate');
	const tab = plate.getByRole('tab', { name: /Pregnant/ });
	await press(page, tab);
	await expect(tab).toHaveAttribute('aria-selected', 'true');
	// The first row is the head's.
	const rows = plate.getByRole('grid', { name: 'Patients' }).getByRole('row');
	await expect(rows.nth(1)).toContainText('Pregnant');
});

test('a switch of a component page turns on', async ({ page }) => {
	expect(await open(page, '/docs/components/switch')).toEqual([]);
	const control = page.locator('main').getByRole('switch').first();
	const before = await control.getAttribute('aria-checked');
	await press(page, control);
	await expect(control).not.toHaveAttribute('aria-checked', before ?? 'false');
});

/** The scripts a page loads, by URL, that hold the editor's model (a name only it uses). */
async function editorScripts(page: Page, path: string) {
	const found: string[] = [];
	const reads: Promise<void>[] = [];
	page.on('response', (response) => {
		if (response.request().resourceType() !== 'script') return;
		reads.push(
			response
				.text()
				.then((body) => {
					if (body.includes('contentMatchAt')) found.push(new URL(response.url()).pathname);
				})
				.catch(() => {})
		);
	});
	expect(await open(page, path)).toEqual([]);
	await Promise.all(reads);
	return found;
}

test('the editor loads on the composer page only', async ({ page }) => {
	test.setTimeout(120_000);
	for (const path of ['/', '/docs/components/textarea', '/docs/components/mention']) {
		expect(await editorScripts(page, path), path).toEqual([]);
	}
	expect(await editorScripts(page, '/docs/components/composer')).not.toEqual([]);
});

test('the composer of the docs takes a message and sends it', async ({ page }) => {
	expect(await open(page, '/docs/components/composer')).toEqual([]);
	const field = page.getByRole('textbox', { name: 'Comment', exact: true });
	await press(page, field);
	await expect(field).toBeFocused();
	await page.keyboard.type('Listo para revisar');
	await expect(field).toContainText('Listo para revisar');
	const post = page.getByRole('button', { name: 'Comment', exact: true });
	await expect(post).toBeEnabled();
	await press(page, post);
	await expect(page.getByRole('status').filter({ hasText: 'Posted' })).toBeVisible();
	await expect(field).toHaveAttribute('data-empty', 'true');
});

test('the composer of the docs keeps what is typed before its scripts load', async ({ page }) => {
	// The page is prerendered with its composers in it, editable. Its scripts wait until the text
	// is in, as on a slow connection.
	let released = false;
	const held: Route[] = [];
	await page.route('**/*', (route) => {
		if (released || route.request().resourceType() !== 'script') return route.continue();
		held.push(route);
	});
	await page.goto('/docs/components/composer', { waitUntil: 'commit' });
	const field = page.getByRole('textbox', { name: 'Comment', exact: true });
	await expect(field).toHaveAttribute('contenteditable', 'true');
	await press(page, field);
	await page.keyboard.type('Confirmo el turno del lunes');
	await expect(field).toHaveText('Confirmo el turno del lunes');
	await expect(page.locator('html[data-hydrated]')).toHaveCount(0);

	released = true;
	await Promise.all(held.map((route) => route.continue()));
	await page.locator('html[data-hydrated]').waitFor({ state: 'attached' });
	const post = page.getByRole('button', { name: 'Comment', exact: true });
	// The editor took the text as its value: the button that waits on an empty box is on.
	await expect(post).toBeEnabled();
	await expect(field).toHaveText('Confirmo el turno del lunes');
	await expect(field).toBeFocused();
	await page.keyboard.type(', a las 9');
	await expect(field).toHaveText('Confirmo el turno del lunes, a las 9');
	await press(page, post);
	await expect(page.getByRole('status').filter({ hasText: 'Posted' })).toBeVisible();
	await expect(field).toHaveAttribute('data-empty', 'true');
});

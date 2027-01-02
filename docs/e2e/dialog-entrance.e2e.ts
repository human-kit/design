import { expect, test, type Page } from '@playwright/test';

// A dialog, the command palette, a picker's dialog and a preview card come in one way: Preview
// Card's.

async function load(page: Page, path: string) {
	await page.goto(path);
	await page.waitForFunction(() => document.querySelector('[data-hydrated]') !== null);
}

const slow = async (page: Page) => {
	const session = await page.context().newCDPSession(page);
	await session.send('Animation.enable');
	await session.send('Animation.setPlaybackRate', { playbackRate: 0.1 });
};

/** The first scale of the panel's way in, and how long it takes. Read while it runs, slowed. */
async function entrance(page: Page, selector: string) {
	return page
		.locator(selector)
		.last()
		.evaluate(async (panel) => {
			for (let frame = 0; frame < 60; frame++) {
				const run = panel
					.getAnimations()
					.find((each) => (each as CSSTransition).transitionProperty === 'scale');
				if (run) {
					const effect = run.effect as KeyframeEffect;
					return {
						from: effect.getKeyframes()[0].scale,
						duration: effect.getTiming().duration
					};
				}
				await new Promise(requestAnimationFrame);
			}
			return null;
		});
}

const openDialog = (page: Page) =>
	page.locator('article .doc-block button[aria-haspopup="dialog"]').first().click();

test('the dialog, the palette, a picker and a card come in the same way', async ({ page }) => {
	await slow(page);
	await load(page, '/docs/components/dialog');
	await openDialog(page);
	const dialog = await entrance(page, '[role="dialog"]');
	expect(dialog).toMatchObject({ from: '0.86' });

	await load(page, '/docs/components/command-palette');
	await page.getByRole('button', { name: 'Open the palette' }).first().click();
	expect(await entrance(page, '[role="dialog"]'), 'palette').toEqual(dialog);

	await load(page, '/lab/picker-forms');
	await page.getByRole('combobox', { name: 'Several cities' }).click();
	expect(await entrance(page, '[data-picker-dialog]'), 'picker').toEqual(dialog);

	await load(page, '/lab/new/preview-card');
	await page.getByRole('link', { name: 'Lucía Fernández' }).hover();
	expect(await entrance(page, '[data-preview-card-content]'), 'card').toEqual(dialog);
});

test('what a dialog holds shows just after its surface', async ({ page }) => {
	await slow(page);
	await load(page, '/docs/components/dialog');
	await openDialog(page);
	const first = page.getByRole('dialog').locator(':scope > *').first();
	await expect(first).toHaveCSS('transition-property', 'opacity');
	await expect(first).toHaveCSS('transition-delay', '0.05s');
	// Not an animation: that is the part's own to use, and stays so once the panel is in.
	await expect(first).toHaveCSS('animation-name', 'none');
});

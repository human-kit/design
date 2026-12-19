import { expect, test, type Page } from '@playwright/test';

// A row of an accordion opened in 150ms and a collapsible in 200ms: one family, two clocks. The
// panel's motion is one value now, shared by both. A branch of a tree, which opens the same way
// from JavaScript, kept sliding with reduced motion on: it opens at once there.

async function panelTransition(page: Page, name: string) {
	await page.goto(`/docs/components/${name}`);
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	return page
		.locator(`article .doc-block [data-${name}-panel]`)
		.first()
		.evaluate((panel) => {
			const style = getComputedStyle(panel);
			return [style.transitionProperty, style.transitionDuration, style.transitionTimingFunction];
		});
}

test('an accordion row and a collapsible open on the same clock', async ({ page }) => {
	const accordion = await panelTransition(page, 'accordion');
	const collapsible = await panelTransition(page, 'collapsible');
	expect(accordion).toEqual(collapsible);
	expect(accordion[0]).toBe('height, opacity');
	expect(accordion[1]).toBe('0.2s');
});

/** Closes the first open branch of the tree and returns the tree's height on every frame. */
async function closeBranch(page: Page) {
	await page.goto('/docs/components/tree');
	await page.waitForFunction(() => 'hydrated' in document.documentElement.dataset);
	const tree = page.locator('article .doc-block [role="tree"]').first();
	await tree.evaluate((node) => {
		const heights: number[] = [];
		(window as unknown as { treeHeights: number[] }).treeHeights = heights;
		const start = performance.now();
		const sample = () => {
			heights.push(node.scrollHeight);
			if (performance.now() - start < 450) requestAnimationFrame(sample);
		};
		sample();
	});
	await tree.locator('[role="treeitem"][aria-expanded="true"] button').first().click();
	await page.waitForTimeout(550);
	const heights = await page.evaluate(
		() => (window as unknown as { treeHeights: number[] }).treeHeights
	);
	const from = heights[0];
	const to = heights[heights.length - 1];
	expect(from - to).toBeGreaterThan(20);
	return heights.filter((height) => to + 2 < height && height < from - 2).length;
}

test('a branch of a tree slides shut', async ({ page }) => {
	expect(await closeBranch(page)).toBeGreaterThanOrEqual(3);
});

test('with reduced motion a branch of a tree shuts at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	expect(await closeBranch(page)).toBe(0);
});

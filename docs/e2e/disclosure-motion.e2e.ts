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
	const steps = heights.slice(1).map((height, index) => heights[index] - height);
	return {
		between: heights.filter((height) => to + 2 < height && height < from - 2).length,
		// The last frame that moved: how much height went in it.
		lastStep: steps.filter((step) => Math.abs(step) > 0.01).pop() ?? 0
	};
}

test('a branch of a tree slides shut', async ({ page }) => {
	const closing = await closeBranch(page);
	expect(closing.between).toBeGreaterThanOrEqual(3);
	// The 2px between rows was the tree's gap: it stayed whole while the rows slid shut and went at
	// once with them, 4px in the last frame for a branch of two. It is each row's margin now, and
	// slides with the row: the close ends on the tail of its ease, well under a pixel.
	expect(Math.abs(closing.lastStep)).toBeLessThan(1.5);
});

test('with reduced motion a branch of a tree shuts at once', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	expect((await closeBranch(page)).between).toBe(0);
});

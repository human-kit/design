/** Every byte a page loads, and the CSS that page alone would ship. */

import { createHash } from 'node:crypto';
import path from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';
import { newPage, waitHydrated } from './browser.mjs';
import { buildCss, reachableFiles } from './tailwind-css.mjs';

// Pages share most of their files, and brotli at full quality is slow: compress each once.
const compressed = new Map();

function compress(buffer) {
	const key = createHash('sha1').update(buffer).digest('base64');
	let size = compressed.get(key);
	if (!size) {
		size = {
			gzip: gzipSync(buffer, { level: 9 }).length,
			brotli: brotliCompressSync(buffer, { params: { [constants.BROTLI_PARAM_QUALITY]: 11 } }).length
		};
		compressed.set(key, size);
	}
	return size;
}

export function sizes(buffers) {
	let raw = 0;
	let gzip = 0;
	let brotli = 0;
	for (const buffer of buffers) {
		const size = compress(buffer);
		raw += buffer.length;
		gzip += size.gzip;
		brotli += size.brotli;
	}
	return { raw, gzip, brotli, files: buffers.length };
}

/** Every JS and CSS byte a page loads, each file compressed on its own as a server would. */
export async function pageWeight(browser, baseUrl, route, { idle = 800 } = {}) {
	const { context, page, errors } = await newPage(browser);
	const scripts = [];
	const styles = [];
	const fonts = [];
	const bodies = [];
	let html = Buffer.alloc(0);
	let status = 0;
	page.on('response', (response) => {
		const type = response.request().resourceType();
		if (!['script', 'stylesheet', 'font', 'document'].includes(type)) return;
		if (type === 'document') status = response.status();
		bodies.push(
			response.body().then(
				(body) => {
					if (type === 'script') scripts.push(body);
					else if (type === 'stylesheet') styles.push(body);
					else if (type === 'font') fonts.push(body);
					else html = body;
				},
				() => {
					/* redirected or aborted */
				}
			)
		);
	});
	try {
		await page.goto(baseUrl + route, { waitUntil: 'load' });
		if (status >= 400) throw new Error(`${route} answered ${status}.`);
		await waitHydrated(page, idle);
		await Promise.all(bodies);
		const domElements = await page.evaluate(() => document.getElementsByTagName('*').length);

		const text = html.toString('utf8');
		const inlineStyles = [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((match) =>
			Buffer.from(match[1])
		);
		const inlineScripts = [...text.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
			.map((match) => Buffer.from(match[1]))
			.filter((buffer) => buffer.length > 0);
		return {
			js: sizes([...scripts, ...inlineScripts]),
			css: sizes(styles),
			inlineCss: sizes(inlineStyles),
			html: sizes([html]),
			fonts: { raw: fonts.reduce((sum, buffer) => sum + buffer.length, 0), files: fonts.length },
			domElements,
			errors
		};
	} finally {
		await context.close();
	}
}

/** The page files whose imports decide the Tailwind CSS of a route. */
function pageEntries(target, route) {
	const app = target.dir;
	if (target.framework === 'svelte') {
		const page = route === '/' ? 'src/routes/+page.svelte' : `src/routes/${route.slice(1)}/+page.svelte`;
		return [path.join(app, 'src/routes/+layout.svelte'), path.join(app, page)];
	}
	const key = route === '/' ? 'index' : route.slice(1).replace('/', '-');
	return [
		path.join(app, 'src/entry-client.tsx'),
		path.join(app, 'src/bench/root.tsx'),
		path.join(app, `src/pages/${key}.tsx`)
	];
}

/** The stylesheet of an app holding only that page. */
export async function pageCss(target, route) {
	const files = await reachableFiles(target.dir, pageEntries(target, route));
	return sizes([Buffer.from(await buildCss(target.dir, path.join(target.dir, target.css), files))]);
}

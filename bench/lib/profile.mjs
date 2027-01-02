/**
 * Attribution for CPU profiles: folds a CDP sampling profile into self time per package, through
 * the hidden source maps every app is built with. A minified chunk says nothing about who wrote
 * the code in it; its source map does.
 */

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import sourceMap from 'source-map-js';

const { SourceMapConsumer } = sourceMap;

/** Ordered rules: the first that matches the original source path names the bucket. */
const BUCKETS = [
	[/node_modules\/svelte\//, 'svelte'],
	[/node_modules\/@sveltejs\/kit\//, 'sveltekit'],
	[/node_modules\/@human-kit\/ui\//, '@human-kit/ui'],
	[/node_modules\/bits-ui\//, 'bits-ui'],
	[/node_modules\/(runed|svelte-toolbelt|style-to-object|inline-style-parser)\//, 'bits-ui deps'],
	[/node_modules\/(react-dom|scheduler)\//, 'react-dom'],
	[/node_modules\/react\//, 'react'],
	[/node_modules\/(radix-ui|@radix-ui\/[^/]+)\//, 'radix-ui'],
	[/node_modules\/cmdk\//, 'cmdk'],
	[/node_modules\/@mui\//, '@mui'],
	[/node_modules\/@emotion\//, 'emotion'],
	[/node_modules\/(@floating-ui\/[^/]+)\//, 'floating-ui'],
	[/node_modules\/tailwind-merge\//, 'tailwind-merge'],
	[/node_modules\/tailwind-variants\//, 'tailwind-variants'],
	[/node_modules\/(clsx|class-variance-authority|cn)\//, 'class utils'],
	[/node_modules\/(@lucide|lucide-react)/, 'icons'],
	[/node_modules\//, 'other packages'],
	[/src\/(lib\/)?components\/ui\//, 'copied components'],
	[/src\//, 'app and bench harness']
];

function bucketOf(source) {
	if (!source) return 'unmapped';
	const normalized = source.replace(/\\/g, '/');
	for (const [pattern, name] of BUCKETS) if (pattern.test(normalized)) return name;
	return 'unmapped';
}

/**
 * @param {object} profile the raw `Profiler.stop` profile
 * @param {(url: string) => string | null} fileOf maps a script URL to its file on disk
 */
export function attribute(profile, fileOf) {
	const consumers = new Map();
	const consumerFor = (url) => {
		if (consumers.has(url)) return consumers.get(url);
		let consumer = null;
		const file = fileOf(url);
		if (file && existsSync(`${file}.map`)) {
			consumer = new SourceMapConsumer(JSON.parse(readFileSync(`${file}.map`, 'utf8')));
		}
		consumers.set(url, consumer);
		return consumer;
	};

	const nodes = new Map(profile.nodes.map((node) => [node.id, node]));
	const selfUs = new Map();
	const { samples = [], timeDeltas = [] } = profile;
	for (let index = 0; index < samples.length; index += 1) {
		selfUs.set(samples[index], (selfUs.get(samples[index]) ?? 0) + (timeDeltas[index] ?? 0));
	}

	const byBucket = new Map();
	const byFunction = new Map();
	let totalUs = 0;
	let busyUs = 0;
	for (const [id, us] of selfUs) {
		const node = nodes.get(id);
		if (!node) continue;
		totalUs += us;
		const frame = node.callFrame;
		let bucket;
		let label;
		if (!frame.url) {
			// (idle), (program), (garbage collector), native builtins.
			bucket = frame.functionName === '(idle)' ? '(idle)' : frame.functionName || '(native)';
			label = bucket;
		} else {
			const consumer = consumerFor(frame.url);
			const original = consumer?.originalPositionFor({
				line: frame.lineNumber + 1,
				column: frame.columnNumber
			});
			bucket = bucketOf(original?.source);
			const where = original?.source
				? `${original.source.replace(/\\/g, '/').replace(/^.*node_modules\//, '').replace(/^(\.\.\/)+/, '')}:${original.line}`
				: frame.url.split('/').pop();
			label = `${original?.name ?? frame.functionName ?? '(anonymous)'} @ ${where}`;
		}
		if (bucket !== '(idle)') busyUs += us;
		byBucket.set(bucket, (byBucket.get(bucket) ?? 0) + us);
		if (bucket !== '(idle)') byFunction.set(label, (byFunction.get(label) ?? 0) + us);
	}

	const share = (us) => (busyUs > 0 ? Number((us / busyUs).toFixed(4)) : 0);
	return {
		busyMs: Number((busyUs / 1000).toFixed(2)),
		totalMs: Number((totalUs / 1000).toFixed(2)),
		buckets: [...byBucket]
			.filter(([name]) => name !== '(idle)')
			.sort((a, b) => b[1] - a[1])
			.map(([name, us]) => ({ name, selfMs: Number((us / 1000).toFixed(2)), share: share(us) })),
		top: [...byFunction]
			.sort((a, b) => b[1] - a[1])
			.slice(0, 15)
			.map(([frame, us]) => ({ frame, selfMs: Number((us / 1000).toFixed(2)), share: share(us) }))
	};
}

/** Maps the URL of a script served by one of the apps to its file in the build output. */
export function fileResolver(appDir, framework) {
	const root =
		// adapter-node leaves the hidden source maps behind, in SvelteKit's own output.
		framework === 'svelte'
			? path.join(appDir, '.svelte-kit/output/client')
			: path.join(appDir, 'dist/client');
	return (url) => {
		try {
			const { pathname } = new URL(url);
			const file = path.join(root, decodeURIComponent(pathname));
			return existsSync(file) ? file : null;
		} catch {
			return null;
		}
	};
}

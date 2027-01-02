/**
 * The apps under measurement and their production servers, on 127.0.0.1 and a free port.
 *
 * A target is one built app: `{ name, dir, framework, css, tailwind }`. `name` is a library of the
 * comparison, or the side (`base`, `head`) of an A/B of two versions of hk design.
 */

import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createServer } from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BENCH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const KINDS = {
	'hk-design': { framework: 'svelte', css: 'src/routes/layout.css', tailwind: true },
	'shadcn-svelte': { framework: 'svelte', css: 'src/routes/layout.css', tailwind: true },
	'shadcn-react': { framework: 'react', css: 'src/index.css', tailwind: true },
	mui: { framework: 'react', css: null, tailwind: false }
};

export const COMPARISON_APPS = Object.keys(KINDS);

export const comparisonTarget = (name) => ({
	name,
	dir: path.join(BENCH, 'apps', name),
	...KINDS[name]
});

export const hkTarget = (name, dir) => ({ ...KINDS['hk-design'], name, dir });

export function freePort() {
	return new Promise((resolve, reject) => {
		const server = createServer();
		server.unref();
		server.on('error', reject);
		server.listen(0, '127.0.0.1', () => {
			const { port } = server.address();
			server.close(() => resolve(port));
		});
	});
}

async function waitFor(url, child, timeoutMs = 60_000) {
	const deadline = Date.now() + timeoutMs;
	while (Date.now() < deadline) {
		if (child.exitCode !== null) throw new Error(`The server of ${url} stopped.`);
		try {
			const response = await fetch(url);
			await response.arrayBuffer();
			if (response.status < 500) return;
		} catch {
			/* not up yet */
		}
		await new Promise((resolve) => setTimeout(resolve, 200));
	}
	throw new Error(`${url} did not start`);
}

/**
 * Starts the server of a target. `log` collects what the server prints on stderr, which is where
 * a page that fails to render says why.
 */
export async function startServer(target) {
	const port = await freePort();
	const entry = target.framework === 'svelte' ? 'build/index.js' : 'server.mjs';
	// Node directly, no shell, so the PID is the server's own and stopping it stops only it.
	const child = spawn(process.execPath, [entry], {
		cwd: target.dir,
		env: { ...process.env, HOST: '127.0.0.1', PORT: String(port), NODE_ENV: 'production' },
		stdio: ['ignore', 'ignore', 'pipe']
	});
	const log = [];
	child.stderr.on('data', (data) => {
		log.push(String(data));
		if (log.length > 200) log.shift();
	});
	const baseUrl = `http://127.0.0.1:${port}`;
	await waitFor(`${baseUrl}/`, child);
	return { ...target, baseUrl, pid: child.pid, child, log };
}

export function stopServer(server) {
	if (!server?.pid) return;
	if (process.platform === 'win32') {
		spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
	} else {
		server.child.kill('SIGTERM');
	}
}

/** Builds an app for production. */
export function build(target) {
	// A version of hk design has no toolchain of its own: it resolves to apps/hk-design's.
	const manifest = createRequire(path.join(target.dir, 'package.json')).resolve('vite/package.json');
	const vite = path.join(path.dirname(manifest), 'bin/vite.js');
	const commands =
		target.framework === 'svelte'
			? [['build']]
			: [['build'], ['build', '--ssr', 'src/entry-server.tsx', '--outDir', 'dist/server']];
	for (const args of commands) {
		const result = spawnSync(process.execPath, [vite, ...args], {
			cwd: target.dir,
			encoding: 'utf8',
			maxBuffer: 64 * 1024 * 1024,
			env: { ...process.env, NODE_ENV: 'production' }
		});
		if (result.status !== 0) {
			throw new Error(`Build of ${target.name} failed:\n${result.stdout}\n${result.stderr}`);
		}
	}
}

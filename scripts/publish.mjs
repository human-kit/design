// Publishes @human-kit/design with the npm CLI instead of `changeset publish`.
//
// `changeset publish` goes through `pnpm publish`, whose trusted publishing
// exchange got a bare E404 from the registry. npm 11.5.1+ does the OIDC exchange
// itself, so the tarball is packed with pnpm (which rewrites `workspace:`
// ranges) and handed to `npm publish`.
//
// Idempotent: a version already on npm is skipped, and the git tag that
// `changeset publish` used to create is created here when missing.

import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const dir = new URL('../packages/cli/', import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('package.json', dir), 'utf8'));
const spec = `${pkg.name}@${pkg.version}`;
const run = (cmd, opts = {}) => execSync(cmd, { stdio: 'inherit', ...opts });

let published = false;
try {
	published = execSync(`npm view ${spec} version`, { encoding: 'utf8' }).trim() === pkg.version;
} catch {
	// `npm view` exits non-zero for a version that does not exist yet.
}

if (published) {
	console.log(`${spec} is already on npm, skipping publish.`);
} else {
	const tarball = execSync('pnpm pack --pack-destination ..', { cwd: dir, encoding: 'utf8' })
		.trim()
		.split('\n')
		.at(-1);
	run(`npm publish "${tarball}" --access public --provenance`, { cwd: dir });
}

const tag = spec;
const hasTag = execSync(`git tag --list "${tag}"`, { encoding: 'utf8' }).trim() !== '';
if (!hasTag) run(`git tag "${tag}"`);

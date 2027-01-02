// Where and with what a run was made, and which version it measures. Node only: the jobs of CI
// that merge and check results install nothing.

import { execFileSync, execSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { arch, cpus, homedir, platform } from 'node:os';
import { join } from 'node:path';
import { stripVTControlCharacters } from 'node:util';
import { bumpVersion, compareVersions, isStable } from '../core/index.mjs';
import { BENCH, lockedVersions, REPO } from './versions.mjs';

export const PACKAGE = '@human-kit/design';
export const HISTORY = join(BENCH, 'history');

/** An error message without the paths of the machine: history files are public. */
export function clean(error) {
	let text = stripVTControlCharacters(String(error?.message ?? error));
	for (const [path, name] of [
		[REPO, '<repo>'],
		[homedir(), '<home>']
	]) {
		for (const form of [path, path.replaceAll('\\', '/'), path.replaceAll('\\', '\\\\')]) {
			text = text.replaceAll(form, name);
		}
	}
	return text.split('\n').slice(0, 3).join(' ').slice(0, 300);
}

// The model of the processor is kept for the runners of CI only: the computer of a person is not
// part of a public file.
export const machine = () => ({
	os: platform(),
	arch: arch(),
	cpu: process.env.CI ? (cpus()[0]?.model.trim() ?? null) : null,
	cores: cpus().length,
	ci: Boolean(process.env.CI)
});

function git(...args) {
	try {
		return execFileSync('git', args, {
			cwd: REPO,
			encoding: 'utf8',
			maxBuffer: 64 * 1024 * 1024,
			stdio: ['ignore', 'pipe', 'ignore']
		}).trim();
	} catch {
		return null;
	}
}

export const headCommit = () => git('rev-parse', 'HEAD');
export const tagCommit = (version) => git('rev-parse', '--verify', `${PACKAGE}@${version}^{commit}`);

/**
 * What the numbers of a version come from: the registry, the CLI that writes it into the app and
 * the packages that it pins. Not the whole lockfile, which the docs site moves too.
 */
export function sourceTree() {
	const parts = [git('rev-parse', 'HEAD:registry'), git('rev-parse', 'HEAD:packages/cli/src')];
	const lockfile = git('show', 'HEAD:pnpm-lock.yaml');
	if (parts.includes(null) || lockfile === null) return null;
	const pins = Object.entries(lockedVersions(lockfile)).sort(([a], [b]) => (a < b ? -1 : 1));
	return createHash('sha1')
		.update(JSON.stringify([parts, pins]))
		.digest('hex');
}

let releases = null;

/** The stable versions on npm and the date of each. */
export function published() {
	if (releases) return releases;
	// A fixed command line, through the shell because npm is a script on Windows.
	const view = (field) =>
		execSync(`npm view ${PACKAGE} ${field} --json`, {
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'pipe']
		});
	const time = JSON.parse(view('time'));
	const versions = Object.keys(time).filter(isStable).sort(compareVersions);
	releases = { versions, time, latest: JSON.parse(view('version')) };
	return releases;
}

const LEVELS = ['patch', 'minor', 'major'];

// The highest bump that the pending changesets ask for.
function pendingBump() {
	let level = 0;
	const dir = join(REPO, '.changeset');
	const files = readdirSync(dir).filter((file) => file.endsWith('.md') && file !== 'README.md');
	for (const file of files) {
		const front = readFileSync(join(dir, file), 'utf8').split('---')[1] ?? '';
		const match = front.match(new RegExp(`['"]${PACKAGE}['"]\\s*:\\s*(patch|minor|major)`));
		if (match) level = Math.max(level, LEVELS.indexOf(match[1]));
	}
	return LEVELS[level];
}

/** The number of `packages/cli` of a materialized version. */
export function versionNumber(version) {
	if (version.kind === 'npm') return version.version;
	const manifest =
		version.kind === 'git'
			? git('show', `${version.version.slice(4)}:packages/cli/package.json`)
			: readFileSync(join(REPO, 'packages/cli/package.json'), 'utf8');
	return JSON.parse(manifest).version;
}

/**
 * The version that a build will be published as. A pull request still has the number of the
 * last release, so the pending changesets say what comes next.
 */
export function releaseVersion(head, base) {
	const [after, before] = [versionNumber(head), versionNumber(base)];
	if (head.kind === 'npm' || compareVersions(after, before) > 0) return after;
	return bumpVersion(before, pendingBump());
}

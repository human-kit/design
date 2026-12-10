import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

/**
 * Records a hash of each file the CLI wrote, keyed by its path from the project root. On the next
 * `add`, a file whose hash still matches is known to be untouched and can take the registry's new
 * version; a file that no longer matches has local edits and is kept. Commit it with the config.
 */
export const LOCK_FILE = 'human-kit-lock.json';

export type Lock = { version: 1; files: Record<string, string> };

/** Line endings are left out, so a checkout with `core.autocrlf` does not read as an edit. */
export function hashContent(content: string) {
	const normalized = content.replace(/\r\n/g, '\n');
	return `sha256-${createHash('sha256').update(normalized).digest('base64')}`;
}

export async function readLock(cwd: string): Promise<Lock> {
	const path = join(cwd, LOCK_FILE);
	if (!existsSync(path)) return { version: 1, files: {} };
	try {
		const lock = JSON.parse(await readFile(path, 'utf8')) as Partial<Lock>;
		if (lock && typeof lock.files === 'object' && lock.files !== null) {
			return { version: 1, files: { ...lock.files } };
		}
	} catch {
		// A broken lock (a bad merge) only costs the hashes: every file is then treated as unknown.
	}
	return { version: 1, files: {} };
}

export async function writeLock(cwd: string, lock: Lock) {
	const files = Object.fromEntries(
		Object.entries(lock.files).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
	);
	await writeFile(join(cwd, LOCK_FILE), JSON.stringify({ version: 1, files }, null, '\t') + '\n');
}

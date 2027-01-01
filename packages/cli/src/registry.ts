import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { isAbsolute, join, resolve } from 'node:path';
import type { ItemType, RegistryItem } from './types.ts';

const ITEM_NAME = /^[a-z0-9-]+$/;
/** `name@range`: an npm name, and only the characters of a semver range. No URL, flag or quote. */
const DEPENDENCY =
	/^(@[a-z0-9~][a-z0-9._~-]*\/)?[a-z0-9~][a-z0-9._~-]*@[a-zA-Z0-9.^~<>=*+-]+( (\|\| )?[a-zA-Z0-9.^~<>=*+-]+)*$/;
/** The folder that the path of a file starts with, by the type of the file. */
const FOLDERS: Record<ItemType, string> = {
	'registry:lib': 'lib',
	'registry:ui': 'ui',
	'registry:style': 'styles'
};

/** A path of plain names below `folder`: no `..`, no empty part, no backslash and no drive. */
function isPathIn(folder: string, path: unknown) {
	if (typeof path !== 'string') return false;
	const [first, ...rest] = path.split('/');
	return (
		first === folder &&
		rest.length > 0 &&
		rest.every((part) => /^[\w.-]+$/.test(part) && !/^\.+$/.test(part))
	);
}

/**
 * Checks what a registry sent before anything uses it. The paths of the files become paths on the
 * disk of the user, and the dependencies become arguments of the package manager. A registry can be
 * any URL, thus an item must not write outside the folders of the kit or run a command.
 */
export function validateItem(value: unknown, name: string): RegistryItem {
	const fail = (what: string): never => {
		throw new Error(`The registry sent an item "${name}" that is not valid: ${what}.`);
	};
	const item = value as RegistryItem | null;
	if (typeof item !== 'object' || item === null) return fail('it is not an object');
	if (item.name !== name) fail(`its name is ${JSON.stringify(item.name)}`);
	if (!Object.hasOwn(FOLDERS, item.type)) fail(`the type ${JSON.stringify(item.type)}`);
	for (const key of ['dependencies', 'registryDependencies', 'files'] as const) {
		if (!Array.isArray(item[key])) fail(`"${key}" is not a list`);
	}
	for (const dependency of item.dependencies) {
		if (typeof dependency !== 'string' || !DEPENDENCY.test(dependency)) {
			fail(`the dependency ${JSON.stringify(dependency)}`);
		}
	}
	for (const dependency of item.registryDependencies) {
		if (typeof dependency !== 'string' || !ITEM_NAME.test(dependency)) {
			fail(`the registry dependency ${JSON.stringify(dependency)}`);
		}
	}
	for (const file of item.files) {
		if (!file || !Object.hasOwn(FOLDERS, file.type) || typeof file.content !== 'string') {
			fail('a file without a known type or without content');
		}
		if (!isPathIn(FOLDERS[file.type], file.path)) fail(`the path ${JSON.stringify(file.path)}`);
	}
	return item;
}

/**
 * Components the kit had and no longer ships, each with what to do now. A project that has one
 * keeps its copy, which gets no more updates.
 */
export const REMOVED = new Map([
	[
		'nav-list',
		'"nav-list" was removed from the kit: the links of a sidebar are parts of Sidebar now. ' +
			'Add or update "sidebar", use Sidebar.Nav, Sidebar.Group and Sidebar.Item where you had ' +
			'NavList.Root, NavList.Group and NavList.Item, then delete your nav-list folder.'
	]
]);

const noItem = (name: string) => REMOVED.get(name) ?? `The registry has no item "${name}".`;

function isUrl(source: string) {
	return /^https?:\/\//.test(source);
}

export async function fetchItem(source: string, name: string, cwd: string): Promise<RegistryItem> {
	if (!ITEM_NAME.test(name)) throw new Error(`"${name}" is not a valid item name.`);

	if (isUrl(source)) {
		const url = `${source.replace(/\/$/, '')}/${name}.json`;
		const response = await fetch(url);
		if (response.status === 404) throw new Error(noItem(name));
		if (!response.ok) throw new Error(`GET ${url} failed with ${response.status}.`);
		return validateItem(await response.json(), name);
	}

	const dir = isAbsolute(source) ? source : resolve(cwd, source);
	const path = join(dir, `${name}.json`);
	if (!existsSync(path)) throw new Error(`${noItem(name)} (${path})`);
	return validateItem(JSON.parse(await readFile(path, 'utf8')), name);
}

/**
 * Fetches the items and all their registry dependencies. A dependency comes before the item
 * that needs it, and each item is in the list one time.
 */
export async function resolveItems(source: string, names: string[], cwd: string) {
	const resolved = new Map<string, RegistryItem>();
	const visiting = new Set<string>();

	async function visit(name: string) {
		if (resolved.has(name) || visiting.has(name)) return;
		visiting.add(name);
		const item = await fetchItem(source, name, cwd);
		for (const dependency of item.registryDependencies) await visit(dependency);
		visiting.delete(name);
		resolved.set(name, item);
	}

	for (const name of names) await visit(name);
	return [...resolved.values()];
}

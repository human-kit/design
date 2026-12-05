import { browser } from '$app/environment';
import { PACKAGE } from '$lib/registry';

/**
 * The reader's package manager, shared by every command of the site and kept between visits.
 * The server cannot know it, thus the command shown is chosen by CSS on `<html data-pm>`: the
 * script in app.html sets it before the first paint, and this state starts from it.
 */
export const MANAGERS = ['pnpm', 'npm', 'yarn', 'bun'] as const;
export type PackageManager = (typeof MANAGERS)[number];

/** How each manager runs a package without installing it. */
export const RUNNERS: Record<PackageManager, string> = {
	pnpm: 'pnpm dlx',
	npm: 'npx',
	yarn: 'yarn dlx',
	bun: 'bunx'
};

/** A command of the CLI as each manager runs it: `add button` gives four lines. */
export const commandsOf = (args: string) =>
	MANAGERS.map((id) => ({ id, code: `${RUNNERS[id]} ${PACKAGE} ${args}` }));

const KEY = 'pm';

const isManager = (value: string | null | undefined): value is PackageManager =>
	!!value && (MANAGERS as readonly string[]).includes(value);

export const pm = $state<{ value: PackageManager }>({
	value:
		browser && isManager(document.documentElement.dataset.pm)
			? document.documentElement.dataset.pm
			: 'pnpm'
});

/** Keeps the choice and mirrors it to `<html data-pm>`. Run in an effect: it reads `pm.value`. */
export function persistPm() {
	if (!browser) return;
	document.documentElement.dataset.pm = pm.value;
	try {
		localStorage.setItem(KEY, pm.value);
	} catch {
		// Storage can be off. The choice then lasts for the page.
	}
}

import { codeKey } from '$lib/code-key';
import { highlight, type Lang } from '$lib/highlight';
import { commandsOf } from '$lib/package-manager.svelte';

/** A block of code as a component shows it: `CodeBlock` trims, `CliCommand` passes bash. */
export type Block = { code: string; lang?: Lang };

export const block = (code: string, lang?: Lang): Block => ({ code: code.trim(), lang });

/** The four lines of a `CliCommand`, one per package manager. */
export const cliBlocks = (args: string): Block[] =>
	commandsOf(args).map(({ code }) => ({ code, lang: 'bash' }));

/**
 * The coloured HTML of the blocks a page shows at first paint, by `codeKey`. A page's server load
 * returns it as `highlighted`, and `Code` draws it as is: the browser hydrates them with no Shiki.
 */
export function highlightBlocks(blocks: Block[]): Record<string, string> {
	return Object.fromEntries(
		blocks.map(({ code, lang }) => [codeKey(code, lang), highlight(code, lang)])
	);
}

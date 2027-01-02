import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// Under the squircle flag a box drawn with a control's or a row's radius keeps the corner of a
// control, and the theme learns which box it is from its `corner-control` utility. This reads the
// sources of the kit and of the docs, thus no part can leave it out.

const root = join(dirname(fileURLToPath(import.meta.url)), '../../..');

/** A class that reads one of those radii as a radius, not one that copies it to another variable. */
const DRAWS = /(?:\[var\(|\(var\(|,var\(|-\(|border-radius:var\()--(?:control|row|pill)-radius/;

const sources = (folder: string) =>
	readdirSync(join(root, folder), { recursive: true, encoding: 'utf8' })
		.filter((file) => /\.(ts|svelte)$/.test(file))
		.map((file) => join(root, folder, file));

describe('corner-control', () => {
	it.each(['registry/src', 'docs/src'])(
		'is beside every control radius in %s',
		(folder) => {
			const files = sources(folder);
			expect(files.length).toBeGreaterThan(50);
			const missing = files.flatMap((file) =>
				readFileSync(file, 'utf8')
					.split('\n')
					.flatMap((line, index) =>
						DRAWS.test(line) && !/(?<![\w:-])corner-control(?![\w-])/.test(line)
							? [`${relative(root, file)}:${index + 1}`]
							: []
					)
			);
			expect(missing, 'Add `corner-control` beside these radius classes').toEqual([]);
		},
		60_000
	);
});

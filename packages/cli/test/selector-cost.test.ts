import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile, optimize } from '@tailwindcss/node';
import { Scanner } from '@tailwindcss/oxide';
import postcss from 'postcss';
import { beforeAll, describe, expect, it } from 'vitest';

// Opening an overlay sets `inert` on the page, which restyles every element once. A browser finds
// the rules to try on an element by the last part of each selector: its id, classes, attributes or
// tag. A rule with none of them is tried on every element, and it is the sum of those that a full
// restyle pays. This builds the CSS of the registry alone and holds the list of such rules.

const registry = join(dirname(fileURLToPath(import.meta.url)), '../../../registry/src');

/** The rules that stay, each with its reason. Do not add one without measuring it. */
const ALLOWED = [
	// Tailwind's preflight and properties, and the theme's own line colour and corner shape.
	/^(\*|::?before|::?after|::backdrop)$/,
	// A project's own control-radius part takes the theme's corner: no bucket for a part of a class.
	/^:where\(\[class\*=/,
	// A stack of choice rows under a finger: its parent is the app's element, any tag, any class.
	/^:where\(:not\(.*:has\(\s*>\s*\[data-choice-row\]/,
	// The room a bare Scroll Edge keeps under a float, on the app's element, any tag: it has to
	// work with no script.
	/^:where\(:has\(\s*>\s*\[data-scroll-edge\]/
];

/** The `:has()` that stay on an element with no name, each with its reason. */
const ALLOWED_HAS = [
	// The two above: their element is the app's.
	/:has\(\s*>\s*\[data-choice-row\]/,
	/:where\(:has\(\s*>\s*\[data-scroll-edge\]/,
	// Only a `form` that is a child of a part is asked, and a page has few.
	/>\s*form:has\(\s*>\s*\[data-overlay-part\]/
];

const HAS_HELP = `A \`:has()\` on a compound with no class, attribute or id makes the browser watch every element,
up to <body>: a press on any button then restyles the whole page. Name the element that holds it,
as in \`in-[[data-menubar-root]:has(…)]\`.`;

const HELP = `These selectors are tried on every element of a page. End each in a class, an attribute or a tag:
- a list in :where() or :is() is not one: write \`:where(a), :where(button)\`;
- \`*:x\`, \`**:x\` and \`divide-*\` end in \`:is(.a > *)\`: write \`[&>*]:x\`, which the browser skips on
  every element with no such ancestor, or \`[:where(&)>:where(*)]:x\` where a class of the child has to win;
- or put the class on the child, or an attribute in front: \`[data-part] > :where(*)\`.`;

/** Splits at the top level: outside brackets, parentheses and escapes. */
function split(text: string, separator: RegExp) {
	const parts: string[] = [];
	let depth = 0;
	let part = '';
	for (let i = 0; i < text.length; i++) {
		const char = text[i];
		if (char === '\\') {
			part += char + (text[++i] ?? '');
			continue;
		}
		if (char === '(' || char === '[') depth++;
		if (char === ')' || char === ']') depth--;
		if (depth === 0 && separator.test(char)) {
			parts.push(part);
			part = '';
		} else part += char;
	}
	return [...parts, part].map((value) => value.trim()).filter(Boolean);
}

/** The compounds of a complex selector, each with the combinator that follows it. */
function compounds(selector: string) {
	const tokens = split(selector.replace(/\s*([>+~])\s*/g, ' $1 '), /\s/);
	const list: { compound: string; next: string }[] = [];
	for (const token of tokens)
		if (/^[>+~]$/.test(token)) list[list.length - 1].next = token;
		else list.push({ compound: token, next: ' ' });
	return list;
}

/** The simple selectors of a compound, escapes made harmless. */
function simples(compound: string) {
	const flat = compound.replace(/\\./g, '_');
	const list: string[] = [];
	let depth = 0;
	for (let i = 0; i < flat.length; i++) {
		const char = flat[i];
		const starts = depth === 0 && /[.#[:*]/.test(char) && !(char === ':' && flat[i - 1] === ':');
		if (starts || list.length === 0) list.push(char);
		else list[list.length - 1] += char;
		if (char === '(' || char === '[') depth++;
		if (char === ')' || char === ']') depth--;
	}
	return list;
}

/** The argument of `:where()` or `:is()`, if it holds one selector only. */
function single(simple: string) {
	const match = simple.match(/^:(?:where|is)\((.*)\)$/s);
	if (!match) return;
	const list = split(match[1], /,/);
	return list.length === 1 ? list[0] : undefined;
}

const isNamed = (simple: string) =>
	/^[.#]/.test(simple) || (simple.startsWith('[') && !/^\[\s*class\b/.test(simple));

/** Whether the browser files a rule under something in its last compound. */
function hasBucket(compound: string): boolean {
	return simples(compound).some((simple) => {
		const inner = single(simple);
		if (inner) return hasBucket(compounds(inner).at(-1)!.compound);
		return (
			isNamed(simple) ||
			/^[a-z]/i.test(simple) ||
			// `[class]` in any form is filed under "has a class", which most elements have.
			/^:(focus|focus-visible|root|host|link|any-link|visited)\b/.test(simple) ||
			/^::?-(webkit|moz)-|^::(placeholder|file-selector-button)/.test(simple)
		);
	});
}

/** Whether a simple selector of an ancestor gives the browser a name to look for up the tree. */
function asks(simple: string): boolean {
	const inner = single(simple);
	// The browser reads into a one-selector `:where()` of an ancestor, not into one at the end.
	if (!inner) return isNamed(simple);
	return simples(compounds(inner).at(-1)!.compound).some(asks) || hasAncestor(inner);
}

/** Whether an ancestor it asks for lets the browser skip the rule on elements without it. */
function hasAncestor(selector: string): boolean {
	return compounds(selector)
		.slice(0, -1)
		.some(({ compound, next }) => (next === ' ' || next === '>') && simples(compound).some(asks));
}

const isTriedOnEveryElement = (selector: string) =>
	!hasBucket(compounds(selector).at(-1)!.compound) && !hasAncestor(selector);

/** The compounds that hold a `:has()` and name no class, attribute or id. */
function looseHas(selector: string, subjectNamed = false): string[] {
	// Escapes made harmless first: a class of Tailwind holds `\\>`, which is no combinator.
	return compounds(selector.replace(/\\./g, '_')).flatMap(({ compound }, index, list) => {
		const parts = simples(compound);
		const named =
			(subjectNamed && index === list.length - 1) ||
			parts.some((part) => {
				const inner = single(part);
				return inner ? simples(compounds(inner).at(-1)!.compound).some(isNamed) : isNamed(part);
			});
		return parts.flatMap((part) => {
			if (part.startsWith(':has(')) return named ? [] : [compound];
			const inner = part.match(/^:(?:where|is|not)\((.*)\)$/s);
			return inner ? split(inner[1], /,/).flatMap((one) => looseHas(one, named)) : [];
		});
	});
}

describe('the classifier', () => {
	it.each([
		'*',
		'::before',
		':where(*)',
		':where(a, button)',
		':is(h1, h2)',
		':is(.a > *)',
		':is(.a *)',
		':where(.a > :not(:last-child))',
		':where([data-a] *):has(> b)',
		':where([class*="x"])',
		':where([data-a], [data-b]):has(> b)',
		'[data-a] ~ *',
		':not(.a)'
	])('counts %s', (selector) => expect(isTriedOnEveryElement(selector)).toBe(true));

	it.each([
		':where(:has(> b)) .a',
		'div:has(> b)',
		':where(*:has(> [data-b])) > .a',
		'.a :not(:has(> b))'
	])('finds the loose :has() of %s', (selector) => expect(looseHas(selector)).not.toEqual([]));

	it.each([
		'.a:has(> b)',
		':where([data-a]:has(> b)) .c',
		':where(.a):has(> b) .c',
		':is(:where(.a):has(b) *)',
		'.a:not(:has(> b))',
		'.has-\\[\\>b\\]\\:c:has(> b) > .d'
	])('finds nothing loose in %s', (selector) => expect(looseHas(selector)).toEqual([]));

	it.each([
		'.a',
		'a:hover',
		':where(a)',
		':where(.rounded-full)',
		'[data-a]',
		'.a > *',
		'.a *',
		'.a[data-b] > :not([data-c])',
		':where(.a) > :where(*)',
		':where(.a:where(:not([data-b], [data-b] *))) > :where(*)',
		':where([data-a]) > :where(:not(:last-child))',
		':where([data-a]) :where(*):has(> b)',
		':where(.a > form:has(> b))',
		'.\\*\\:x > *',
		'.a::before',
		':focus-visible'
	])('lets %s be', (selector) => expect(isTriedOnEveryElement(selector)).toBe(false));
});

describe("the registry's CSS", () => {
	let selectors: string[] = [];

	beforeAll(async () => {
		const compiler = await compile(
			`@import 'tailwindcss' source(none);
			@import './styles/theme.css';`,
			{ base: registry, onDependency: () => {} }
		);
		const scanner = new Scanner({ sources: [{ base: registry, pattern: '**/*', negated: false }] });
		// Flattened, so a nested rule is read as the selector the browser gets.
		const { code } = optimize(compiler.build(scanner.scan()), { minify: false });
		postcss.parse(code).walkRules((rule) => {
			const parent = rule.parent;
			if (parent?.type === 'atrule' && /keyframes$/.test((parent as postcss.AtRule).name)) return;
			if (parent?.type === 'rule') throw new Error(`A nested rule was left: ${rule.selector}`);
			selectors.push(...split(rule.selector, /,/));
		});
		selectors = [...new Set(selectors)];
	}, 60_000);

	it('holds the whole kit', () => {
		expect(selectors.length).toBeGreaterThan(1000);
	});

	it('has no rule tried on every element but the known ones', () => {
		const found = selectors.filter(
			(selector) =>
				isTriedOnEveryElement(selector) && !ALLOWED.some((allowed) => allowed.test(selector))
		);
		expect(found, `${HELP}\n\n${found.join('\n')}\n`).toEqual([]);
	});

	it('asks `:has()` of no element without a name but the known ones', () => {
		const found = selectors.filter(
			(selector) =>
				looseHas(selector).length > 0 && !ALLOWED_HAS.some((allowed) => allowed.test(selector))
		);
		expect(found, `${HAS_HELP}\n\n${found.join('\n')}\n`).toEqual([]);
	});
});

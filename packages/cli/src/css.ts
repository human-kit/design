/** The file a style item is written to, next to the CSS file of the app. */
export function styleFile(name: string) {
	return `human-kit-${name}.css`;
}

/** The file the theme is written to, next to the CSS file of the app. */
export const THEME_FILE = styleFile('theme');
/** The file of the Geist faces, which the app can leave out. */
export const FONT_FILE = styleFile('font');
/** The imports of the font that the theme file held up to 0.2.x. */
export const FONT_IMPORTS = [
	"@import '@fontsource-variable/geist';",
	"@import '@fontsource-variable/geist-mono';"
];

// The markers of the block that older versions pasted into the CSS file of the app.
const LEGACY_START = '/* human-kit:theme:start */';
const LEGACY_END = '/* human-kit:theme:end */';

const TAILWIND_IMPORT = /^@import\s+['"]tailwindcss['"][^;]*;[ \t]*$/m;
// The statements CSS allows before an `@import`: the charset, other imports, layer orders.
const LEADING_STATEMENT = /^\s*(@charset\s[^;]*;|@import\s[^;]*;|@layer\s[^{;]*;)[ \t]*\r?\n?/;

/** The whole line that imports `file`, with its line break. */
function importLine(file: string) {
	const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return new RegExp(`^@import\\s+(url\\()?['"](\\./)?${escaped}['"][^;]*;[ \\t]*\\r?\\n?`, 'm');
}

function importsTheme(css: string, file: string) {
	return importLine(file).test(css);
}

/**
 * Adds the `@import` of a style file other than the theme (the font): on the line after the
 * import of the theme, else where the theme's would go. A file that imports it is left as it is.
 */
export function addStyleImport(css: string, file: string): ThemeImportResult {
	if (importsTheme(css, file)) {
		return { css, hasTailwind: TAILWIND_IMPORT.test(css), changes: [] };
	}
	const theme = importLine(THEME_FILE).exec(css);
	if (!theme) return addThemeImport(css, file);
	const line = `@import './${file}';`;
	let at = theme.index + theme[0].length;
	let insert = `${line}\n`;
	// The theme's line is the last of the file, without a line break.
	if (!theme[0].endsWith('\n')) insert = `\n${line}`;
	if (at > css.length) at = css.length;
	return {
		css: css.slice(0, at) + insert + css.slice(at),
		hasTailwind: TAILWIND_IMPORT.test(css),
		changes: [`added ${line} after the import of ${THEME_FILE}`]
	};
}

/** Takes out the line that imports `file`, if there is one. */
export function removeStyleImport(css: string, file: string) {
	const match = importLine(file).exec(css);
	if (!match) return { css, removed: false };
	return {
		css: css.slice(0, match.index) + css.slice(match.index + match[0].length),
		removed: true
	};
}

/**
 * Takes the imports of the Geist faces out of a theme file written by 0.2.x, which held them:
 * they now live in their own file. Only those lines change.
 */
export function stripFontImports(theme: string) {
	let result = theme;
	for (const statement of FONT_IMPORTS) {
		const escaped = statement.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, `['"]`);
		result = result.replace(new RegExp(`^${escaped}[ \\t]*\\r?\\n?`, 'm'), '');
	}
	return result;
}

export type ThemeImportResult = {
	css: string;
	hasTailwind: boolean;
	/** What was changed in the file, one line each, to show to the user. */
	changes: string[];
};

/**
 * Adds one `@import` of the theme file to the CSS file of the app: after the import of Tailwind,
 * or, without one, after the imports at the top of the file, where CSS still reads it. No other
 * line moves. A file that imports the theme already is left as it is.
 *
 * A theme block pasted by an older version is taken out, since the import replaces it; the change
 * is listed for the user.
 */
export function addThemeImport(
	css: string,
	file = THEME_FILE,
	/** The `@import` statements of the theme, as written in it. */
	themeImports: string[] = []
): ThemeImportResult {
	const changes: string[] = [];
	let result = css;

	const start = result.indexOf(LEGACY_START);
	const end = result.indexOf(LEGACY_END);
	if (start !== -1 && end > start) {
		const after = end + LEGACY_END.length;
		result = (
			result.slice(0, start).trimEnd() +
			'\n' +
			result.slice(after).replace(/^\s*\n/, '')
		).replace(/\n{3,}/g, '\n\n');
		changes.push(`removed the theme block pasted by an older version (it is now in ${file})`);
		// That version also moved the theme's imports up. They stay: the theme file imports them too,
		// so the user can delete them, but a line the user may rely on is not taken silently.
		const hoisted = themeImports.filter((statement) => result.includes(statement));
		if (hoisted.length > 0) {
			changes.push(`left ${hoisted.join(' ')}: ${file} imports them now, you can remove them`);
		}
	}

	const tailwind = TAILWIND_IMPORT.exec(result);
	const line = `@import './${file}';`;
	if (!importsTheme(result, file)) {
		let at: number;
		if (tailwind) {
			at = tailwind.index + tailwind[0].length;
		} else {
			at = 0;
			for (let match; (match = LEADING_STATEMENT.exec(result.slice(at)));) {
				at += match[0].length;
			}
			// After the last leading statement's line break, or at the top of the file.
			at = at > 0 ? at - (result[at - 1] === '\n' ? 1 : 0) : 0;
		}
		const before = result.slice(0, at);
		const rest = result.slice(at);
		result = at === 0 ? `${line}\n${rest}` : `${before}\n${line}${rest}`;
		changes.push(`added ${line}${tailwind ? " after @import 'tailwindcss'" : ''}`);
	}

	return { css: result, hasTailwind: tailwind !== null, changes };
}

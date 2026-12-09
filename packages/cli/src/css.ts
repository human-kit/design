/** The file the theme is written to, next to the CSS file of the app. */
export const THEME_FILE = 'human-kit-theme.css';

// The markers of the block that older versions pasted into the CSS file of the app.
const LEGACY_START = '/* human-kit:theme:start */';
const LEGACY_END = '/* human-kit:theme:end */';

const TAILWIND_IMPORT = /^@import\s+['"]tailwindcss['"][^;]*;[ \t]*$/m;
// The statements CSS allows before an `@import`: the charset, other imports, layer orders.
const LEADING_STATEMENT = /^\s*(@charset\s[^;]*;|@import\s[^;]*;|@layer\s[^{;]*;)[ \t]*\r?\n?/;

function importsTheme(css: string, file: string) {
	const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return new RegExp(`^@import\\s+(url\\()?['"](\\./)?${escaped}['"]`, 'm').test(css);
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

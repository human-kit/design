/**
 * Fits a wrapped dock to its lines. A flex box that wraps keeps the whole width it may take, so
 * a dock on two lines stood as wide as the block with dead space at both ends of each line. This
 * lays the controls on as few lines as at the full width, balanced so the last line is no lone
 * control, breaks the lines where it chose, and sets the dock as wide as its widest line.
 *
 * Self-contained (globals only, no imports, no outer names): its source also runs inline in the
 * page, so the first paint already has the fitted dock.
 *
 * The dock's children: `[data-dock-col]` a control with its caption, `[data-dock-rule]` the rule
 * between two groups, `[data-dock-break]` an empty element before each control but the first,
 * which forces a line when it is on.
 */
export function fitDock(dock: HTMLElement) {
	const kids = [...dock.children] as HTMLElement[];
	const breaks = kids.filter((el) => el.hasAttribute('data-dock-break'));
	const rules = kids.filter((el) => el.hasAttribute('data-dock-rule'));

	// Back to one line, nothing forced: the widths below are read from it.
	for (const el of breaks) el.removeAttribute('data-on');
	for (const el of rules) el.style.removeProperty('display');
	// As wide as it may be: the max-width clamps this, and gives the room there is.
	dock.style.width = '100000px';

	const style = getComputedStyle(dock);
	const gap = parseFloat(style.columnGap) || 0;
	const pad =
		parseFloat(style.paddingLeft) +
		parseFloat(style.paddingRight) +
		parseFloat(style.borderLeftWidth) +
		parseFloat(style.borderRightWidth);
	const room = dock.getBoundingClientRect().width - pad;

	// Each control with what leads it on a shared line: the gap, and the rule before it if any.
	type Unit = { col: HTMLElement; brk: HTMLElement | null; rule: HTMLElement | null };
	const units: (Unit & { width: number; lead: number })[] = [];
	let brk: HTMLElement | null = null;
	let rule: HTMLElement | null = null;
	for (const el of kids) {
		if (el.hasAttribute('data-dock-break')) brk = el;
		else if (el.hasAttribute('data-dock-rule')) rule = el;
		else if (el.hasAttribute('data-dock-col')) {
			let lead = units.length ? gap : 0;
			if (rule) {
				const r = getComputedStyle(rule);
				lead +=
					rule.getBoundingClientRect().width +
					parseFloat(r.marginLeft) +
					parseFloat(r.marginRight) +
					gap;
			}
			units.push({ col: el, brk, rule, width: el.getBoundingClientRect().width, lead });
			brk = null;
			rule = null;
		}
	}

	// The lines a width makes, filled one after the other as the browser would.
	const lay = (width: number) => {
		const starts = [0];
		let line = 0;
		units.forEach((u, i) => {
			if (i === 0) line = u.width;
			else if (line + u.lead + u.width <= width + 0.01) line += u.lead + u.width;
			else {
				starts.push(i);
				line = u.width;
			}
		});
		return starts;
	};

	const one = units.reduce((sum, u, i) => sum + (i ? u.lead : 0) + u.width, 0);
	if (units.length < 2 || one <= room + 0.01) {
		// It fits on one line: the box sizes itself, and slides with a control that changes.
		dock.style.removeProperty('width');
		return;
	}

	// The narrowest width that keeps as few lines as the full one: every line is a run of
	// controls, so the answer is one of the runs' widths.
	const count = lay(room).length;
	const widths: number[] = [];
	for (let a = 0; a < units.length; a++) {
		let run = units[a].width;
		widths.push(run);
		for (let b = a + 1; b < units.length; b++) {
			run += units[b].lead + units[b].width;
			widths.push(run);
		}
	}
	widths.sort((x, y) => x - y);
	// Never under the widest control: alone on its line, it would stand out of the dock.
	const least = Math.max(...units.map((u) => u.width));
	const width =
		widths.find((w) => w >= least && w <= room + 0.01 && lay(w).length <= count) ?? room;

	// A line starts where it was laid: its break is on, and a rule there would stand at its edge.
	for (const i of lay(width).slice(1)) {
		units[i].brk?.setAttribute('data-on', '');
		if (units[i].rule) units[i].rule.style.display = 'none';
	}
	// A hair over the widest line: fractions of a pixel must not wrap a line that just fits.
	dock.style.width = `${width + pad + 0.05}px`;
}

/** The inline form of `fitDock`, run against the element just before the script. */
export const fitDockScript = () =>
	`<script>(${fitDock.toString()})(document.currentScript.previousElementSibling)</script>`;

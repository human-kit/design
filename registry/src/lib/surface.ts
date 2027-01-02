/**
 * The two boxes a part can stand on, as its `variant` values beside `ghost`, which draws none.
 * Shared by the parts that come in these three looks (the collapsible, the accordion, the
 * timeline), so a box changes here once and every part follows.
 *
 * - `outline`: a white card of its own, lifted by the kit's small shadow.
 * - `filled`: one soft grey panel with no edge, a tint lighter than a field (ink at 4%), so a
 *   field on it still shows. In dark it takes 9%: with less it reads as the outline card.
 *
 * Each value is written out whole: Tailwind finds a class only as it reads in the source.
 */
export const surface = {
	outline: 'rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-sm',
	filled: 'rounded-[var(--panel-radius,0.75rem)] bg-ink/4 dark:bg-ink/9'
} as const;

export type SurfaceVariant = 'ghost' | keyof typeof surface;

/**
 * The box of a bar of controls (the menu bar, the toolbar, the navigation menu), in the button's
 * own looks: `outline` is a box that stands off the page, `filled` the soft grey that does not. Its corner is
 * the controls' plus the room to them, so the two run parallel. Forced colours draw the hidden
 * outline as the box's line.
 */
export const barSurface = {
	outline:
		'rounded-[calc(var(--control-radius,0.5rem)+var(--panel-pad,0.25rem)*var(--corner-scale,1))] corner-control bg-control p-[var(--panel-pad,0.25rem)] shadow-control outline-hidden',
	filled:
		'rounded-[calc(var(--control-radius,0.5rem)+var(--panel-pad,0.25rem)*var(--corner-scale,1))] corner-control bg-ink/4 dark:bg-ink/9 p-[var(--panel-pad,0.25rem)] outline-hidden'
} as const;

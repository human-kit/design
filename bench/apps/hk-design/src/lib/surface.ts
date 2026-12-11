/**
 * The two boxes a part can stand on, as its `variant` values beside `ghost`, which draws none.
 * Shared by the parts that come in these three looks (the collapsible, the accordion, the
 * timeline), so a box changes here once and every part follows.
 *
 * - `outline`: a white card of its own, lifted by the kit's small shadow.
 * - `filled`: one soft grey panel with no edge, the filled field's grey (ink at 4%).
 *
 * Each value is written out whole: Tailwind finds a class only as it reads in the source.
 */
export const surface = {
	outline: 'rounded-[var(--panel-radius,0.75rem)] bg-surface shadow-sm',
	filled: 'rounded-[var(--panel-radius,0.75rem)] bg-ink/4'
} as const;

export type SurfaceVariant = 'ghost' | keyof typeof surface;

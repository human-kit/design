import type { ProgressTone } from '@registry/ui/progress';
import type { Labels } from '@registry/lib/labels';

export type MeterTone = ProgressTone;
export type MeterStatus = 'optimum' | 'suboptimum' | 'critical';

/**
 * The fill by status, from the `data-status` the parts carry. In CSS and not worked out in
 * script, so the colour is right in the server's HTML. A ring reads it from the root, as its
 * circle is not a part.
 */
export const meterStatusClasses = {
	bar: 'data-[status=optimum]:bg-success-ink data-[status=suboptimum]:bg-warning-ink data-[status=critical]:bg-danger-ink',
	// On the drawing, as `color`: the track is the same colour, faint, and both cross together.
	ring: 'group-data-[status=optimum]/meter:text-success-ink group-data-[status=suboptimum]/meter:text-warning-ink group-data-[status=critical]/meter:text-danger-ink'
};

/**
 * The ring's box and stroke, in px: thick, as an activity ring, where Progress's is a line.
 */
export const METER_RINGS = {
	sm: { box: 16, stroke: 3 },
	default: { box: 20, stroke: 3.5 },
	lg: { box: 32, stroke: 5 },
	xl: { box: 48, stroke: 6 },
	'2xl': { box: 112, stroke: 12 }
} as const;

export type MeterRingSize = keyof typeof METER_RINGS;

/**
 * The value in words, with the status after it: a colour alone does not reach everyone. There is
 * no status with no `low`, `high` or `optimum`.
 */
export function meterValueText(formatted: string, status: MeterStatus | undefined, labels: Labels) {
	if (status === undefined || status === 'optimum') return formatted;
	return `${formatted}, ${status === 'critical' ? labels.meterCritical : labels.meterWarning}`;
}

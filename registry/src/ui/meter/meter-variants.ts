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
	ring: 'group-data-[status=optimum]/meter:stroke-success-ink group-data-[status=suboptimum]/meter:stroke-warning-ink group-data-[status=critical]/meter:stroke-danger-ink'
};

/**
 * The value in words, with the status after it: a colour alone does not reach everyone. There is
 * no status with no `low`, `high` or `optimum`.
 */
export function meterValueText(formatted: string, status: MeterStatus | undefined, labels: Labels) {
	if (status === undefined || status === 'optimum') return formatted;
	return `${formatted}, ${status === 'critical' ? labels.meterCritical : labels.meterWarning}`;
}

import type { BadgeTone } from '@registry/ui/badge/badge-variants';
import type { GanttTask as PrimitiveTask } from '@human-kit/ui/gantt';

/** A task, with the tone of the badge that colours its bar. Blue without one. */
export type GanttTask = PrimitiveTask & { tone?: BadgeTone };

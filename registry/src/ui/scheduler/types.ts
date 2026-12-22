import type { SchedulerEvent as PrimitiveEvent } from '@human-kit/ui/scheduler';
import type { BadgeTone } from '@registry/ui/badge';

/** An event, with the colour it takes. */
export type SchedulerEvent = PrimitiveEvent & { tone?: BadgeTone };

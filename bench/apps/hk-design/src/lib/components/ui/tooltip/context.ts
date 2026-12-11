import type { Tooltip as TooltipPrimitive } from '@human-kit/ui/tooltip';
import { getContext, setContext, type ComponentProps } from 'svelte';

type Placement = ComponentProps<typeof TooltipPrimitive.Content>['placement'];

/** One tooltip of a group: what the shared label says and where, while its anchor has it. */
export type TooltipGroupItem = {
	readonly anchor: HTMLElement | null;
	readonly text: string;
	readonly shortcut: string | undefined;
	readonly placement: Placement;
	readonly offset: number | undefined;
	readonly delay: number | undefined;
	readonly disabled: boolean;
	readonly className: string | undefined;
};

export type TooltipGroupContext = {
	/** Adds a tooltip to the group; the returned function takes it out. */
	register: (item: TooltipGroupItem) => () => void;
};

const KEY = Symbol('tooltip-group');

export function setTooltipGroupContext(context: TooltipGroupContext) {
	setContext(KEY, context);
}

export function getTooltipGroupContext(): TooltipGroupContext | undefined {
	return getContext<TooltipGroupContext>(KEY);
}

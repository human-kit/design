import type { Component } from 'svelte';
import Brain from '@lucide/svelte/icons/brain';
import Dot from '@lucide/svelte/icons/dot';
import FileText from '@lucide/svelte/icons/file-text';
import Search from '@lucide/svelte/icons/search';
import SquareTerminal from '@lucide/svelte/icons/square-terminal';
import Wrench from '@lucide/svelte/icons/wrench';

/**
 * The mark of each kind of step. A kind the map does not know takes the generic dot: any text is
 * a correct kind, and an app adds its own by passing an `icon` to the step.
 */
export const reasoningKindIcons: Record<string, Component> = {
	thinking: Brain,
	search: Search,
	tool: Wrench,
	read: FileText,
	code: SquareTerminal
};

export const reasoningGenericIcon: Component = Dot;

export function reasoningIconOf(kind: string | undefined): Component {
	return (kind && reasoningKindIcons[kind]) || reasoningGenericIcon;
}

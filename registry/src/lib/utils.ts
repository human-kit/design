import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';
import { createTV } from 'tailwind-variants';

/**
 * The scales of the theme that `tailwind-merge` does not know. Without them it reads
 * `text-small` as a colour, thus `text-small text-ink` merges down to `text-ink` and the size
 * goes away. The same applies to the shadows named for their role.
 */
const mergeConfig = {
	extend: {
		theme: {
			text: ['caption', 'small', 'body', 'emphasis', 'heading', 'title', 'display'],
			// The radii and the elevation shadows are Tailwind's own scales, which it knows. These
			// are the old names, kept as aliases in the theme.
			radius: ['check', 'control', 'card', 'dialog'],
			shadow: [
				'control',
				'control-hover',
				'control-pressed',
				'control-flat',
				'field',
				'field-hover',
				'readonly',
				'filled',
				'filled-pressed',
				'tag',
				'mark',
				'mark-hover',
				'mark-on',
				'mark-on-hover',
				'primary',
				'primary-pressed',
				'primary-rest',
				'primary-inset',
				'contact',
				'knob',
				'focus',
				'focus-inset',
				'invalid',
				'invalid-focus',
				'focus-line',
				'invalid-focus-line',
				'chip',
				'segment-chip',
				'switch-rail',
				'switch-on',
				'switch-thumb',
				'tooltip',
				'card',
				'popover',
				'dialog'
			]
		}
	}
};

const merge = extendTailwindMerge(mergeConfig);

/** Joins class names and removes the Tailwind classes that a later class overrides. */
export function cn(...inputs: ClassValue[]) {
	return merge(clsx(inputs));
}

/** `tailwind-variants` with the same merge rules as `cn()`. */
export const tv = createTV({ twMergeConfig: mergeConfig });

export type { VariantProps } from 'tailwind-variants';

import { tv, type VariantProps } from '@registry/lib/utils';

// A sunken grey panel with no edge of its own; one shade deeper under the pointer. Named as the
// filled field is: a grey fill, no edge.
const filled = {
	root: 'flex-col items-center gap-2 border-transparent bg-ink/3 px-4 py-5 text-center hovered:bg-ink/4',
	// On the grey panel the tile goes the other way, to the surface, or it would vanish.
	tile: 'bg-surface'
};

/**
 * A place to drop files. It is a button, so Tab reaches it and Enter or Space opens the
 * picker; a paste while it has the focus also counts. The three variants say the same thing
 * (an icon, what to do, and a quieter hint) and differ only in the box around it.
 */
export const dropzoneVariants = tv({
	slots: {
		root: [
			'flex w-full cursor-pointer rounded-[var(--panel-radius,0.75rem)] border text-body text-ink outline-hidden',
			'transition-[border-color,box-shadow] duration-150 ease-out',
			'data-focus-visible:shadow-focus',
			// A file held over it: only the edge turns to the primary, solid. The icon and the
			// text stay as they are, so nothing inside jumps while the file moves.
			'data-drop-target:border-solid data-drop-target:border-primary',
			'disabled:cursor-not-allowed disabled:opacity-45'
		],
		// The icon sits on a small grey tile, the same in the three variants.
		tile: 'grid size-7 shrink-0 place-items-center rounded-lg bg-hover text-ink-muted',
		icon: 'size-4 stroke-[1.75]',
		text: 'flex min-w-0 flex-col gap-0.5',
		title: 'font-medium',
		hint: 'text-caption text-ink-subtle'
	},
	variants: {
		variant: {
			// A dashed edge on whatever it sits on, and a faint grey under the pointer.
			outline: {
				root: 'flex-col items-center gap-2 border-dashed border-ink/20 px-4 py-5 text-center hovered:bg-ink/2'
			},
			filled,
			/**
			 * @deprecated Renamed `filled`: it draws a grey panel at rest, and a ghost in the kit
			 * has no box at rest. Kept for one release with the same look; use `filled`.
			 */
			ghost: filled,
			// The same, on one line and left-aligned: for the foot of a card or a list of files.
			inline: {
				root: 'items-center gap-2.5 border-dashed border-ink/15 px-3 py-2.5 text-start hovered:bg-ink/2',
				title: 'truncate',
				hint: 'truncate'
			}
		}
	},
	defaultVariants: { variant: 'outline' }
});

export type DropzoneVariant = NonNullable<VariantProps<typeof dropzoneVariants>['variant']>;

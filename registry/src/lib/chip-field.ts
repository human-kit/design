import { tv } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';
import { chip } from '@registry/lib/chip-recipe';

/**
 * A field of the family that holds chips before its text: the tags input, and the combobox of
 * several values. Its box grows by a line when the chips wrap: at one line it is as tall as an
 * input of the same size.
 *
 * Its box is a `group/chips`. Each chip says `data-chip` and the text field
 * `data-chip-input`; `chipMotion` reads the same marks.
 */
export const chipFieldVariants = tv({
	slots: {
		control: [
			'group/chips flex w-full min-w-0 cursor-text items-start gap-0.5 p-0.5',
			field.box.within
		],
		// The chips' places are measured from here.
		content: 'relative flex min-w-0 flex-1 flex-wrap items-center gap-0.5',
		// The chips wrap in the same lines as the text field.
		list: 'contents',
		tag: [
			chip.base,
			// The selected chip stands up out of the row, ringed in ink, before a second key takes it.
			'transition-[scale,background-color,box-shadow] duration-(--duration-spring-snappy) ease-spring-snappy',
			'data-focused:z-1 data-focused:scale-105 data-focused:bg-ink/14 data-focused:shadow-chip-selected',
			// It answers the finger on its button before the button lets go.
			'motion-safe:has-[button:active]:scale-95',
			// Born from script (chip-motion.ts); it leaves where it stood, into a soft blur.
			'data-entering:animate-none data-exiting:blur-out-[2px] data-exiting:animation-duration-[120ms] data-exiting:ease-(--ease-out-strong)',
			'data-duplicate:animate-chip-shake'
		],
		tagText: 'truncate',
		remove: [
			chip.remove,
			'transition-[scale,color,background-color] duration-(--duration-spring-snappy) ease-spring-snappy motion-safe:active:scale-80 motion-safe:active:duration-75',
			'in-data-focused:text-ink'
		],
		// With no chips it is first, and its text starts where an input's does: see the sizes.
		input: [
			// Positioned, so it paints over the chips: what it overlaps of the last one would hide its
			// caret.
			'relative w-8 min-w-0 flex-1 bg-transparent text-ellipsis text-ink outline-hidden placeholder:text-ink-subtle',
			'data-disabled:cursor-not-allowed data-readonly:cursor-default',
			// The placeholder asks for the first tag; beside the chips it would read as one more.
			'group-has-[[data-chip]]/chips:placeholder:text-transparent',
			// Empty beside the chips it takes no room of its own, so a full row opens no blank line
			// under them: the caret waits after the last chip, its 2px taken back on both sides.
			'group-has-[[data-chip]]/chips:placeholder-shown:min-w-0.5 group-has-[[data-chip]]/chips:placeholder-shown:-mx-0.5 group-has-[[data-chip]]/chips:placeholder-shown:px-0!',
			// With text in it, the field is as wide as the text, and takes the next line when the
			// words no longer fit instead of scrolling them in what was left of this one.
			'group-has-[[data-chip]]/chips:not-placeholder-shown:field-sizing-content group-has-[[data-chip]]/chips:not-placeholder-shown:w-auto group-has-[[data-chip]]/chips:not-placeholder-shown:max-w-full group-has-[[data-chip]]/chips:not-placeholder-shown:basis-auto'
		]
	},
	variants: {
		variant: {
			default: { control: field.looks.within.default, tag: chip.look.default },
			filled: { control: field.looks.within.filled, tag: chip.look.filled },
			outline: { control: field.looks.within.outline, tag: chip.look.outline },
			ghost: { control: field.looks.within.ghost, tag: chip.look.ghost },
			underline: {
				control: [
					field.looks.within.underline,
					// The line takes 1px of the height, so the chips give it back.
					'px-0 pb-px'
				],
				tag: chip.look.underline
			}
		},
		size: {
			sm: {
				control: ['min-h-[var(--control-height-sm,1.5rem)]', fieldSize.face.sm],
				tag: [chip.size.sm, chip.avatar.sm.chip],
				tagText: chip.avatar.sm.text,
				remove: chip.removeSize.sm,
				input: [
					fieldSize.inline.sm,
					'first:ps-1 first:touch:ps-1.5',
					'h-[calc(var(--control-height-sm,1.5rem)-4px)]'
				]
			},
			default: {
				control: ['min-h-[var(--control-height,1.625rem)]', fieldSize.face.default],
				tag: [chip.size.default, chip.avatar.default.chip],
				tagText: chip.avatar.default.text,
				remove: chip.removeSize.default,
				input: [
					fieldSize.inline.default,
					'first:ps-1.5 first:touch:ps-2',
					'h-[calc(var(--control-height,1.625rem)-4px)]'
				]
			},
			lg: {
				control: ['min-h-[var(--control-height-lg,1.875rem)]', fieldSize.face.lg],
				tag: [chip.size.lg, chip.avatar.lg.chip],
				tagText: chip.avatar.lg.text,
				remove: chip.removeSize.lg,
				input: [
					fieldSize.inline.lg,
					'first:ps-2 first:touch:ps-2.5',
					'h-[calc(var(--control-height-lg,1.875rem)-4px)]'
				]
			}
		}
	},
	// An underline has no side room for the text to take from: it starts where an input's does, at
	// the start of the line under a mouse, and at the input's inset on touch.
	compoundVariants: [
		{ variant: 'underline', size: 'sm', class: { input: 'first:ps-0 first:touch:ps-2' } },
		{ variant: 'underline', size: 'default', class: { input: 'first:ps-0 first:touch:ps-2.5' } },
		{ variant: 'underline', size: 'lg', class: { input: 'first:ps-0 first:touch:ps-3' } }
	],
	defaultVariants: { variant: 'filled', size: 'default' }
});

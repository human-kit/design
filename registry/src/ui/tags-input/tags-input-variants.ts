import { tv, type VariantProps } from '@registry/lib/utils';
import { field, fieldSize } from '@registry/lib/field-recipe';
import { chip } from '@registry/lib/chip-recipe';

/**
 * A field of the family whose box grows by a line when its tags wrap: at one line it is as tall
 * as an input of the same size.
 */
export const tagsInputVariants = tv({
	slots: {
		root: 'group/tags flex w-full min-w-0 flex-col',
		control: [
			'flex w-full min-w-0 cursor-text items-start gap-0.5 p-0.5',
			field.box.within,
			'data-invalid:shadow-invalid data-invalid:focus-within:shadow-invalid-focus'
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
			// Born from script (motion.ts); it leaves where it stood, smaller.
			'data-entering:animate-none data-exiting:zoom-out-50 data-exiting:blur-out-[2px] data-exiting:animation-duration-[160ms] data-exiting:ease-(--ease-out-strong)',
			'data-duplicate:animate-chip-shake'
		],
		tagText: 'truncate',
		remove: [
			chip.remove,
			'transition-[scale,color,background-color] duration-(--duration-spring-snappy) ease-spring-snappy motion-safe:active:scale-80 motion-safe:active:duration-75',
			'in-data-focused:text-ink'
		],
		edit: 'min-w-[2ch] field-sizing-content max-w-full bg-transparent text-ink outline-hidden',
		// With no chips it is first, and its text starts where an input's does: see the sizes.
		input: [
			'w-8 min-w-0 flex-1 bg-transparent text-ellipsis text-ink outline-hidden placeholder:text-ink-subtle',
			'data-disabled:cursor-not-allowed data-readonly:cursor-default',
			// The placeholder asks for the first tag; beside the chips it would read as one more.
			'group-has-[[data-tags-input-tag]]/tags:placeholder:text-transparent',
			// Empty beside the chips it takes no room of its own, so a full row opens no blank line
			// under them: the caret waits after the last chip.
			'group-has-[[data-tags-input-tag]]/tags:placeholder-shown:min-w-0.5 group-has-[[data-tags-input-tag]]/tags:placeholder-shown:-ms-1 group-has-[[data-tags-input-tag]]/tags:placeholder-shown:px-0!',
			// With text in it, the field is as wide as the text, and takes the next line when the
			// words no longer fit instead of scrolling them in what was left of this one.
			'group-has-[[data-tags-input-tag]]/tags:not-placeholder-shown:field-sizing-content group-has-[[data-tags-input-tag]]/tags:not-placeholder-shown:w-auto group-has-[[data-tags-input-tag]]/tags:not-placeholder-shown:max-w-full group-has-[[data-tags-input-tag]]/tags:not-placeholder-shown:basis-auto'
		],
		clear: [
			'grid shrink-0 cursor-pointer place-items-center text-ink-muted outline-hidden',
			'transition-[color,background-color,scale,opacity,visibility] duration-150 hovered:bg-hover hovered:text-ink data-pressed:bg-ink/8 motion-safe:active:scale-90',
			// Gone while there is nothing to clear; its room stays, so the chips do not move.
			'data-disabled:pointer-events-none data-disabled:invisible data-disabled:scale-50 data-disabled:opacity-0 [&_svg]:pointer-events-none'
		],
		message: 'mt-1 text-small text-danger-ink'
	},
	variants: {
		variant: {
			default: { control: field.looks.within.default, tag: chip.look.default },
			filled: { control: field.looks.within.filled, tag: chip.look.filled },
			ghost: { control: field.looks.within.ghost, tag: chip.look.ghost },
			underline: {
				control: [
					field.looks.within.underline,
					// The line takes 1px of the height, so the chips give it back.
					'px-0 pb-px',
					'data-invalid:border-danger-solid data-invalid:shadow-none data-invalid:focus-within:shadow-invalid-focus-line'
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
				],
				clear: fieldSize.addon.sm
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
				],
				clear: fieldSize.addon.default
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
				],
				clear: fieldSize.addon.lg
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
	defaultVariants: { variant: 'default', size: 'default' }
});

export type TagsInputVariant = NonNullable<VariantProps<typeof tagsInputVariants>['variant']>;
export type TagsInputSize = NonNullable<VariantProps<typeof tagsInputVariants>['size']>;

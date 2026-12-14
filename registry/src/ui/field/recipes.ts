import { tv } from '@registry/lib/utils';

/**
 * The name over a control. Red with the control while what it holds is wrong, so the two read
 * as one thing that failed, and faded with it while it is disabled. On touch it is a step heavier
 * and a grey under the ink (`--label-ink`), so the value in the field is what reads first. The
 * label of a choice, the words beside a checkbox, a radio or a switch, is what is chosen: it
 * keeps the ink and the weight of text.
 */
export const fieldLabelVariants = tv({
	// A 19px line, not the body's 20: with the 4px under it, a field takes a round height.
	base: [
		'block w-fit transition-[color,opacity]',
		'text-[length:var(--label-text,0.8125rem)] leading-[calc(var(--label-text,0.8125rem)+6px)]'
	],
	variants: {
		invalid: { true: 'text-danger-ink', false: '' },
		disabled: { true: 'opacity-45', false: '' },
		choice: { true: '', false: '' }
	},
	compoundVariants: [
		{ invalid: false, choice: false, class: 'text-[color:var(--label-ink,var(--ink))]' },
		{ invalid: false, choice: true, class: 'text-ink' },
		{ choice: false, class: 'font-[number:var(--label-weight,400)]' }
	],
	defaultVariants: { invalid: false, disabled: false, choice: false }
});

/**
 * The line under a control: a hint about what it takes, or what is wrong with it. One recipe
 * for both because they take turns in the same place: the error replaces the hint while there
 * is one, so a field that goes wrong does not push the form down.
 */
export const fieldMessageVariants = tv({
	base: [
		'transition-[color,opacity]',
		'text-[length:var(--caption-text,0.6875rem)] leading-[calc(var(--caption-text,0.6875rem)+4px)]'
	],
	variants: {
		tone: {
			hint: 'text-ink-muted',
			error: 'font-medium text-danger-ink'
		}
	},
	defaultVariants: { tone: 'hint' }
});

/**
 * The mark after the name of a field that has to be filled. Only drawn: the control says it to
 * assistive technology with `aria-required`. A step bigger than the label so it reads beside it,
 * with no leading of its own, so a required label is no taller than an optional one.
 */
export const fieldRequiredMarkClass = 'text-heading leading-0 text-danger-ink';

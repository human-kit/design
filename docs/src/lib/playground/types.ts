/** One row of a playground's panel: what it sets, and how it is set. */
export type Control = (
	| {
			type: 'choice';
			name: string;
			options: readonly string[];
			default: string;
			/** What the panel calls an option, when its name in code would read poorly. */
			labels?: Record<string, string>;
			/**
			 * Set with an arrow back and one forward instead of a list: for options walked through
			 * in order, as the steps of a stepper. The looks with no arrows of their own keep a list.
			 */
			arrows?: boolean;
	  }
	| { type: 'boolean'; name: string; default: boolean }
	| { type: 'text'; name: string; default: string }
) & {
	/** Shows the row only when it applies: a prop of one shape of the component, not the other. */
	when?: (values: Values) => boolean;
	/** What the panel calls the row, when the prop's name would read poorly. */
	title?: string;
	/**
	 * The component animates this change on its own, as the stop of a Shimmer: the preview is not
	 * morphed, which would draw the two animations together.
	 */
	own?: boolean;
};

export type Values = Record<string, string | boolean>;

/** The props of a tag as written in code: a default is left out, `true` is the bare name. */
export function props(values: Values, controls: readonly Control[], skip: string[] = []) {
	return controls
		.filter((control) => !skip.includes(control.name) && values[control.name] !== control.default)
		.map((control) => {
			const value = values[control.name];
			if (value === true) return ` ${control.name}`;
			if (value === false) return ` ${control.name}={false}`;
			return ` ${control.name}="${value}"`;
		})
		.join('');
}

/**
 * The words that code shortens. The panel spells them out, so a new option reads well with no
 * label of its own: `lg` is "Large", `icon-sm` is "Icon small".
 */
const WORDS: Record<string, string> = {
	'3xs': 'extra extra extra small',
	'2xs': 'extra extra small',
	xs: 'extra small',
	sm: 'small',
	md: 'medium',
	lg: 'large',
	xl: 'extra large',
	'2xl': 'extra extra large',
	'3xl': 'extra extra extra large'
};

/** An option as the panel shows it: its own label, or its name in words, with a capital. */
export function optionLabel(control: Control, option: string) {
	const label = control.type === 'choice' ? control.labels?.[option] : undefined;
	if (label) return label;
	const words = option
		.split('-')
		.map((part) => WORDS[part] ?? part)
		.join(' ');
	return words.charAt(0).toUpperCase() + words.slice(1);
}

/** A prop's name as the panel shows it: `hourCycle` is "Hour cycle". */
export function propTitle(name: string) {
	const words = name.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
	return words.charAt(0).toUpperCase() + words.slice(1);
}

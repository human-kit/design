/**
 * The segmented look, shared by the segmented tabs and the segmented toggle group: a sunken rail
 * with the picked option lifted on a chip. Tabs switch what is in view; a toggle group sets a
 * value. They differ in what they are, not in how they look, so the look lives here once.
 *
 * The rail has no edge of its own: 2px off the chip's, it would draw a second frame. Its fill
 * alone sets it off. 2px of rail around the chips, whose corners are the rail's less those 2px.
 * A chip 4px shorter than a control keeps the whole at a control's height. Each value is written
 * out whole, with its states: Tailwind finds a class only as it reads in the source.
 */
export const segment = {
	rail: 'gap-0.5 rounded-[var(--control-radius,0.5rem)] corner-control bg-surface-sunken p-0.5',
	chip: 'rounded-[calc(var(--control-radius,0.5rem)-2px*var(--corner-scale,1))] corner-control',
	/**
	 * The picked option drawn as the chip itself, until the sliding chip is measured on the
	 * client: the server's paint already looks as the page will. Its focus halo wins the shadow.
	 */
	picked:
		'data-selected:bg-surface-raised data-selected:not-data-focus-visible:shadow-control-flat',
	/** On the rail, once the sliding chip is there: the picked option hands its look to it. */
	handedOver:
		'data-indicator-ready:[&>*]:data-selected:bg-transparent data-indicator-ready:[&>*]:data-selected:not-data-focus-visible:shadow-none',
	/** The chip that slides under the picked option: a chip of its own, lifted. */
	lifted: 'bg-surface-raised shadow-control-flat',
	/**
	 * The slide: the pill travels in Morph's time and curve (200ms, out hard), most of the way in
	 * the first frames; none when motion is reduced.
	 */
	slide:
		'transition-[left,top,width,height,opacity] duration-200 ease-out-strong motion-reduce:transition-none'
} as const;

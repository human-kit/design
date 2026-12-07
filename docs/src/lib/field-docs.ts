import { fieldSizes, fieldVariants } from '@registry/lib/field-recipe';
import { controlSizes } from '@registry/lib/control';
import { buttonVariants } from '@registry/ui/button';

/**
 * The field family's looks and sizes as its docs show them, read off the recipe: a look added
 * there shows in every field's table and playground at once.
 */
const union = (names: readonly string[]) => names.map((name) => `'${name}'`).join(' | ');

export const fieldVariantType = union(fieldVariants);
export const fieldSizeType = union(fieldSizes);
export const controlSizeType = union(controlSizes);
/** The sizes with a label, for a preview that shows words: the icon squares would cut them. */
export const labelSizes = controlSizes.filter((size) => !size.startsWith('icon'));

/** A button's looks, in the recipe's order: every trigger that is a button offers the same. */
export const buttonVariantNames = Object.keys(buttonVariants.variants.variant);
export const buttonVariantType = union(buttonVariantNames);

export { controlSizes, fieldSizes, fieldVariants };

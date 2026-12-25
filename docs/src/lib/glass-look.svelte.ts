import type { GlassLook } from './theme-flags';

/** The look in use, shared by the switches and the code to copy on the theming guide. */
export const glassLook = $state<{ value: GlassLook }>({ value: 'material' });

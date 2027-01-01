import { createContext } from 'svelte';

/** Which component the sheet draws: its id, or `all`. Read by each piece, which draws or not. */
export const [getShown, setShown] = createContext<() => string>();

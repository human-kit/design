import { getContext, setContext } from 'svelte';
import type { carouselVariants } from './carousel-variants';

const KEY = Symbol('human-kit.carousel');
const THUMBNAILS = Symbol('human-kit.carousel-thumbnails');

type Styles = ReturnType<typeof carouselVariants>;

/** The root tells its parts which classes to draw with. */
export const setCarouselStyles = (read: () => Styles) => setContext(KEY, read);
export const getCarouselStyles = () => getContext<() => Styles>(KEY);

/** A slide trigger in a strip of thumbnails draws itself as one. */
export const setThumbnails = (read: () => boolean) => setContext(THUMBNAILS, read);
export const getThumbnails = () => getContext<(() => boolean) | undefined>(THUMBNAILS);

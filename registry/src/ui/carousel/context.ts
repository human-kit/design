import { getContext, setContext } from 'svelte';
import type { carouselVariants } from './carousel-variants';
import type { ScrollEdgeWash } from '@registry/ui/scroll-edge';

const KEY = Symbol('human-kit.carousel');
const THUMBNAILS = Symbol('human-kit.carousel-thumbnails');
const EDGES = Symbol('human-kit.carousel-edges');

type Styles = ReturnType<typeof carouselVariants>;

/** The root tells its parts which classes to draw with. */
export const setCarouselStyles = (read: () => Styles) => setContext(KEY, read);
export const getCarouselStyles = () => getContext<() => Styles>(KEY);

/** What the viewport needs to draw the edges of `edgeFade`. */
type Edges = { fade: boolean; wash: ScrollEdgeWash };
export const setCarouselEdges = (read: () => Edges) => setContext(EDGES, read);
export const getCarouselEdges = () => getContext<() => Edges>(EDGES);

/** Whether the carousel tells how far along it is: without it no mark can glide. */
const PROGRESS = Symbol('human-kit.carousel-progress');
export const setCarouselProgress = (read: () => boolean) => setContext(PROGRESS, read);
export const getCarouselProgress = () => getContext<() => boolean>(PROGRESS);

/** A slide trigger in a strip of thumbnails draws itself as one. */
export const setThumbnails = (read: () => boolean) => setContext(THUMBNAILS, read);
export const getThumbnails = () => getContext<(() => boolean) | undefined>(THUMBNAILS);

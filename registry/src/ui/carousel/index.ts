import Root from './carousel.svelte';
import Viewport from './carousel-viewport.svelte';
import Item from './carousel-item.svelte';
import Previous from './carousel-previous.svelte';
import Next from './carousel-next.svelte';
import SlideTriggers from './carousel-slide-triggers.svelte';
import SlideTrigger from './carousel-slide-trigger.svelte';
import Autoplay from './carousel-autoplay.svelte';
import Status from './carousel-status.svelte';
import { carouselVariants } from './carousel-variants';
import { Carousel as CarouselPrimitive } from '@human-kit/ui/carousel';

const VirtualItems = CarouselPrimitive.VirtualItems;

export {
	Root,
	Viewport,
	Item,
	VirtualItems,
	Previous,
	Next,
	SlideTriggers,
	SlideTrigger,
	Autoplay,
	Status,
	carouselVariants
};

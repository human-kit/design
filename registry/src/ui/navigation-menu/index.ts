import Root from './navigation-menu.svelte';
import List from './navigation-menu-list.svelte';
import Trigger from './navigation-menu-trigger.svelte';
import Content from './navigation-menu-content.svelte';
import Link from './navigation-menu-link.svelte';
import { navigationMenuVariants, type NavigationMenuVariant } from './navigation-menu-variants';
import { NavigationMenu as NavigationMenuPrimitive } from '@human-kit/ui/navigation-menu';

const Item = NavigationMenuPrimitive.Item;

export {
	Root,
	List,
	Item,
	Trigger,
	Content,
	Link,
	navigationMenuVariants,
	type NavigationMenuVariant
};

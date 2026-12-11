import { Menu as MenuPrimitive } from '@human-kit/ui/menu';
import Content from './menu-content.svelte';
import GroupLabel from './menu-group-label.svelte';
import Group from './menu-group.svelte';
import CheckboxItem from './menu-checkbox-item.svelte';
import Item from './menu-item.svelte';
import { menuInset, menuItemVariants } from './menu-item-variants';
import RadioGroup from './menu-radio-group.svelte';
import RadioItem from './menu-radio-item.svelte';
import Separator from './menu-separator.svelte';
import SubmenuTrigger from './menu-submenu-trigger.svelte';
import Trigger from './menu-trigger.svelte';

const Root = MenuPrimitive.Root;
const SubmenuRoot = MenuPrimitive.SubmenuRoot;
const ContextTrigger = MenuPrimitive.ContextTrigger;

export {
	Root,
	Trigger,
	ContextTrigger,
	Content,
	Item,
	CheckboxItem,
	RadioGroup,
	RadioItem,
	Separator,
	Group,
	GroupLabel,
	SubmenuRoot,
	SubmenuTrigger,
	menuItemVariants,
	menuInset
};

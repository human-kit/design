import Root from './menubar.svelte';
import Trigger from './menubar-trigger.svelte';
import Content from './menubar-content.svelte';
import { menubarVariants, type MenubarVariant } from './menubar-variants';
import {
	CheckboxItem,
	Group,
	GroupLabel,
	Item,
	RadioGroup,
	RadioItem,
	Separator,
	SubmenuRoot,
	SubmenuTrigger
} from '@registry/ui/menu';
import { Menubar as MenubarPrimitive } from '@human-kit/ui/menubar';

// Each menu of the bar is a menu: the rows in its panel are the rows of Menu.
const Menu = MenubarPrimitive.Menu;

export {
	Root,
	Menu,
	Trigger,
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
	menubarVariants,
	type MenubarVariant
};

import { Drawer as DrawerPrimitive } from '@human-kit/ui/drawer';
import Action from './drawer-action.svelte';
import Bar from './drawer-bar.svelte';
import Body from './drawer-body.svelte';
import Content from './drawer-content.svelte';
import { drawerContentVariants, type DrawerSide, type DrawerSize } from './drawer-content-variants';
import {
	sheetActionVariants as drawerActionVariants,
	sheetBarVariants as drawerBarVariants,
	type SheetActionTone as DrawerActionTone
} from '@registry/lib/sheet-bar';
import Description from './drawer-description.svelte';
import Footer from './drawer-footer.svelte';
import Header from './drawer-header.svelte';
import Title from './drawer-title.svelte';

// The root, the trigger and the close button have no look of their own. Give the trigger and
// the close button the classes of a button: `class={buttonVariants({ variant: 'outline' })}`.
const Root = DrawerPrimitive.Root;
const Trigger = DrawerPrimitive.Trigger;
const Close = DrawerPrimitive.Close;

export {
	Root,
	Trigger,
	Close,
	Content,
	Header,
	Bar,
	Action,
	Body,
	Footer,
	Title,
	Description,
	drawerContentVariants,
	drawerBarVariants,
	drawerActionVariants,
	type DrawerActionTone,
	type DrawerSide,
	type DrawerSize
};

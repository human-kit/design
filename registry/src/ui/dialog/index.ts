import { Dialog as DialogPrimitive } from '@human-kit/ui/dialog';
import Body from './dialog-body.svelte';
import Content from './dialog-content.svelte';
import { dialogContentVariants, type DialogSize } from './dialog-content-variants';
import Description from './dialog-description.svelte';
import Footer from './dialog-footer.svelte';
import Header from './dialog-header.svelte';
import Title from './dialog-title.svelte';

// The root, the trigger and the close button have no look of their own. Give the trigger and
// the close button the classes of a button: `class={buttonVariants({ variant: 'outline' })}`.
const Root = DialogPrimitive.Root;
const Trigger = DialogPrimitive.Trigger;
const Close = DialogPrimitive.Close;

export {
	Root,
	Trigger,
	Close,
	Content,
	Header,
	Body,
	Footer,
	Title,
	Description,
	dialogContentVariants,
	type DialogSize
};

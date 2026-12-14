import { Select as SelectPrimitive } from '@human-kit/ui/select';
import Content from './select-content.svelte';
import Item from './select-item.svelte';
import Label from './select-label.svelte';
import SheetAction from './select-sheet-action.svelte';
import SheetBar from './select-sheet-bar.svelte';
import SheetFooter from './select-sheet-footer.svelte';
import Trigger from './select-trigger.svelte';

// The root holds the state and has no look. `Value` takes its classes from the trigger.
const Root = SelectPrimitive.Root;
const Value = SelectPrimitive.Value;

// The sheet's parts are written among the options and drawn by `Select.Content`, in a sheet only.
export { Root, Label, Trigger, Value, Content, Item, SheetBar, SheetAction, SheetFooter };

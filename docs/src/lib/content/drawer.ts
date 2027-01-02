import type { ComponentDoc } from './types';

// A closing script tag in this string would end the page's script block, thus it is split.
const usage = `<script lang="ts">
	import { buttonVariants } from '$lib/components/ui/button';
	import * as Drawer from '$lib/components/ui/drawer';
</${'script'}>

<Drawer.Root side="right">
	<Drawer.Trigger class={buttonVariants({ variant: 'outline' })}>Open patient</Drawer.Trigger>
	<Drawer.Content side="right">
		<Drawer.Header>
			<Drawer.Title>Laura Gómez</Drawer.Title>
		</Drawer.Header>
		<Drawer.Body>…</Drawer.Body>
		<Drawer.Footer>
			<Drawer.Close class={buttonVariants({ variant: 'outline' })}>Close</Drawer.Close>
		</Drawer.Footer>
	</Drawer.Content>
</Drawer.Root>`;

export const doc: ComponentDoc = {
	usage,
	examples: {
		bar: {
			title: 'A bar instead of a footer',
			description:
				"A sheet as a phone draws one: `Drawer.Bar` at the top holds the way out at the start, the title in the middle and the action at the end, and the panel has no footer and no close button of its own. `Drawer.Action` is a word, not a box: `cancel` in the muted ink, `confirm` in the primary's ink. Give `close` to the one that only closes. The select's sheet draws the same bar: `Select.SheetBar` and `Select.SheetAction` are these two."
		},
		stacked: {
			title: 'Stacked buttons',
			description:
				'`orientation="vertical"` on the footer stacks its buttons at every width, each as wide as the panel: a narrow drawer has no room for a row. The main action, written last, ends up on top.'
		},
		'snap-points': {
			title: 'Snap points',
			description:
				'`snapPoints` gives the panel places to rest between closed and fully open: a fraction of the screen, pixels, or any CSS length. This one opens at 40% and a drag up takes it to its full height.'
		}
	},
	guidelines: [
		'Use a drawer for a record or a task that sits beside the page: a patient, an order, a filter. For a short question that must be answered before going on, use a dialog.',
		'Hang it on the `right` for detail on a wide screen, and on the `bottom` on a phone, where the thumb reaches it and a swipe down puts it away.',
		'Give the root and the content the same `side`. The root owns the drag and defaults to `bottom`; the content owns the look and defaults to `right`.',
		'Use `sm` for a filter or a short form, `md` for a record, and `lg` for one with a table or two columns.',
		'For a panel that shares the screen with the page behind it, give the content `curtain={false}` and the root `modal={false}` and `shouldCloseOnInteractOutside={false}`: the page then takes presses and scrolls while the panel stays open.',
		'The drag variables, such as `--drawer-swipe-movement-y`, are not inherited: a child of the panel that reads one needs `inherit` for it on itself and on each element in between.',
		'Put what scrolls in `Drawer.Body`, and leave the grab bar and the header outside it: a drag there moves the panel, a drag in the body selects text.',
		'A body with more than it holds scrolls under the `Drawer.Header` or `Drawer.Bar` and the `Drawer.Footer` by itself, and blurs away there. The `Drawer.Footer` then has no ledge. `scrollUnder={false}` on the body keeps them apart.',
		'Always keep a way to close it with the keyboard, the close button or `Drawer.Close`: a swipe has no keyboard equivalent.',
		'On a phone, a sheet with a short form reads best with `Drawer.Bar`: Cancel and Save at the top, where they stay in view over the keyboard, and no footer under the fields.'
	],
	accessibility: [
		'The content is a `role="dialog"` with `aria-modal` while open, named by `Drawer.Title` and described by `Drawer.Description`. Always give it a title.',
		'While open the focus stays inside it, the page behind is hidden from a screen reader and does not scroll, on iOS Safari too.',
		'The focus goes to the first control when it opens, and back to the trigger when it closes. The close button comes last in the code for that reason, though it sits in the corner.',
		'Escape and a press outside close the topmost layer only: a popover open inside the drawer closes first.',
		'The close button is named by `closeLabel`, "Close" unless you give another word. The grab bar is hidden from assistive technology.'
	],
	api: [
		{
			part: 'Drawer.Root',
			note: 'It draws nothing of its own.',
			props: [
				{
					name: 'open',
					type: 'boolean',
					description: 'Whether the drawer shows. Bindable.'
				},
				{
					name: 'defaultOpen',
					type: 'boolean',
					default: 'false',
					description: 'Whether it starts open, when no `open` is bound.'
				},
				{
					name: 'onOpenChange',
					type: '(open: boolean) => void',
					description: 'Runs when it opens or closes.'
				},
				{
					name: 'controlledOpen',
					type: 'boolean',
					default: 'false',
					description:
						'Stops it writing back to `open`: it only reports through `onOpenChange`, so your code can refuse a change.'
				},
				{
					name: 'side',
					type: "'top' | 'right' | 'bottom' | 'left'",
					default: "'bottom'",
					description:
						'The edge it hangs on, and so the way a swipe sends it off. Give the content the same.'
				},
				{
					name: 'modal',
					type: "boolean | 'trap-focus'",
					default: 'true',
					description:
						"How much of the page it takes: `true` holds the focus and stops the scroll, `'trap-focus'` only holds the focus, `false` neither."
				},
				{
					name: 'dismissible',
					type: 'boolean',
					default: 'true',
					description: 'Lets a swipe toward its edge close it.'
				},
				{
					name: 'shouldCloseOnEscape',
					type: 'boolean',
					default: 'true',
					description: 'Closes it with Escape.'
				},
				{
					name: 'shouldCloseOnInteractOutside',
					type: 'boolean',
					default: 'true',
					description: 'Closes it on a press outside the panel.'
				},
				{
					name: 'snapPoints',
					type: 'readonly (number | string)[]',
					description:
						'Places to rest between closed and open: a fraction of the screen up to `1`, pixels above it, or a CSS length.'
				},
				{
					name: 'snapPoint',
					type: 'number | string | null',
					description: 'The snap point it rests on. Bindable.'
				},
				{
					name: 'defaultSnapPoint',
					type: 'number | string | null',
					description: 'The snap point it opens on, when no `snapPoint` is bound.'
				},
				{
					name: 'onSnapPointChange',
					type: '(snapPoint: number | string | null, event?: Event) => void',
					description: 'Runs when it moves to another snap point.'
				},
				{
					name: 'snapToSequentialPoints',
					type: 'boolean',
					default: 'false',
					description: 'Stops a fast flick at the next snap point instead of skipping one.'
				},
				{
					name: 'handle',
					type: 'DrawerHandle',
					description:
						'Opens it from an object made by `createDrawerHandle()`, for a trigger anywhere else in the page.'
				},
				{
					name: 'triggerRef',
					type: 'HTMLElement | null',
					description:
						'The element the focus goes back to on close. `Drawer.Trigger` sets it. Bindable.'
				}
			]
		},
		{
			part: 'Drawer.Trigger',
			note: "Plus every attribute of a native `<button>` but `type`. It has no look: give it the classes of a button, `buttonVariants({ variant: 'outline' })`.",
			props: [
				{
					name: 'handle',
					type: 'DrawerHandle',
					description: 'Opens the drawer of that handle, from outside its root.'
				},
				{
					name: 'payload',
					type: 'unknown',
					description: "A value handed to the root's `children` snippet when this trigger opens it."
				},
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered button. Bindable.'
				}
			]
		},
		{
			part: 'Drawer.Content',
			note: 'Plus every attribute of a `<div>`. It brings its own portal and the curtain over the page.',
			props: [
				{
					name: 'side',
					type: "'top' | 'right' | 'bottom' | 'left'",
					default: "'right'",
					description: 'The edge it is drawn on. At the bottom it gets a grab bar.'
				},
				{
					name: 'size',
					type: "'sm' | 'md' | 'lg'",
					default: "'md'",
					description:
						'How wide it gets. A side panel is 320, 384 or 512px wide. A sheet at the top or the bottom spans a phone and, from the `sm` width up, stands centred at most 448, 576 or 768px wide.'
				},
				{
					name: 'showCloseButton',
					type: 'boolean',
					default: 'true',
					description:
						'Shows a close button in the top corner. A panel with a `Drawer.Bar` has none: the way out is in the bar.'
				},
				{
					name: 'closeLabel',
					type: 'string',
					default: 'labels.close',
					description: 'The name of the close button, read aloud.'
				},
				{
					name: 'bare',
					type: 'boolean',
					default: 'false',
					description:
						'No surface of its own: no fill, shadow, corners or glass. For content that draws its own cards, as the menu’s action sheet does.'
				},
				{
					name: 'backdrop',
					type: "'blur' | 'dim'",
					description:
						'What is behind it: the page dimmed, or frosted too. By default the theme’s `data-backdrop` flag says, on <html>.'
				},
				{
					name: 'curtain',
					type: 'boolean',
					default: 'true',
					description:
						'The shade over the page. `false` draws none, for a panel beside a page that stays in use: pair it with `modal={false}` and `shouldCloseOnInteractOutside={false}` on the root, or the page is blocked with nothing to show it.'
				},
				{
					name: 'initialFocus',
					type: 'HTMLElement | string | (() => HTMLElement | null | undefined)',
					description: 'What takes the focus when it opens, instead of the first control.'
				},
				{
					name: 'touchAction',
					type: 'string | null',
					description:
						'The `touch-action` of the panel. A side panel defaults to `pan-y`, so its content still scrolls.'
				}
			]
		},
		{
			part: 'Drawer.Body',
			note: 'Plus every attribute of a `<div>`. The only part that scrolls, and the panel is not dragged from it.',
			props: [
				{
					name: 'scrollUnder',
					type: 'boolean',
					default: 'true',
					description:
						'While it has more than it holds, the body runs under the header and the footer, and blurs away there; the footer drops its ledge. `false` keeps the three one after the other.'
				},
				{ name: 'class', type: 'string', description: 'Classes merged onto the body.' }
			]
		},
		{
			part: 'Drawer.Header',
			note: 'Plus every attribute of a `<div>`. It holds the title and the description, and keeps room for the close button.',
			props: [{ name: 'class', type: 'string', description: 'Classes merged onto the header.' }]
		},
		{
			part: 'Drawer.Bar',
			note: 'Plus every attribute of a `<div>`. Put it first in `Drawer.Content`, with a `Drawer.Title` as its child: the panel then draws no close button, and the sheet needs no footer. Its look comes from the `sheet-bar` lib, shared with `Select.SheetBar`.',
			props: [
				{
					name: 'start',
					type: 'Snippet',
					description: 'The action at the start: the way out, as a `Drawer.Action` with `close`.'
				},
				{
					name: 'end',
					type: 'Snippet',
					description: 'The action at the end: the one the sheet is for, as `Save` or `Done`.'
				},
				{
					name: 'children',
					type: 'Snippet',
					description: 'The title, centred on the panel whatever the length of the words beside it.'
				}
			]
		},
		{
			part: 'Drawer.Action',
			note: 'Plus every attribute of a native `<button>`, as `type="submit"` and `form` for the form in the body.',
			props: [
				{
					name: 'tone',
					type: "'cancel' | 'confirm'",
					default: "'cancel'",
					description:
						"The way out, in the muted ink, or the action the sheet is for, in the primary's ink and semibold."
				},
				{
					name: 'close',
					type: 'boolean',
					default: 'false',
					description: 'Closes the drawer when pressed, as `Drawer.Close` does.'
				}
			]
		},
		{
			part: 'Drawer.Footer',
			note: 'Plus every attribute of a `<div>`. It sits at the foot of the panel; an empty footer is not drawn.',
			props: [
				{
					name: 'orientation',
					type: "'horizontal' | 'vertical'",
					default: "'horizontal'",
					description:
						'`horizontal` lines the buttons up at the end from `sm` up and stacks them below it. `vertical` stacks them at every width.'
				},
				{ name: 'class', type: 'string', description: 'Classes merged onto the footer.' }
			]
		},
		{
			part: 'Drawer.Title',
			note: 'Plus every attribute of the heading it renders. It names the drawer.',
			props: [{ name: 'class', type: 'string', description: 'Classes merged onto the title.' }]
		},
		{
			part: 'Drawer.Description',
			note: 'Plus every attribute of the paragraph it renders. It describes the drawer.',
			props: [{ name: 'class', type: 'string', description: 'Classes merged onto the text.' }]
		},
		{
			part: 'Drawer.Close',
			note: 'Plus every attribute of a native `<button>` but `type`. It closes the drawer it is in. It has no look: give it the classes of a button.',
			props: [
				{
					name: 'element',
					type: 'HTMLButtonElement | null',
					description: 'The rendered button. Bindable.'
				}
			]
		}
	]
};

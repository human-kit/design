<script lang="ts">
	import * as Sidebar from '@registry/ui/sidebar';
	import Calendar from '@lucide/svelte/icons/calendar';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Inbox from '@lucide/svelte/icons/inbox';
	import Settings from '@lucide/svelte/icons/settings';
	import Users from '@lucide/svelte/icons/users';

	let collapsed = $state(false);
</script>

<!-- 16px round: the sidebar keeps its items 8px in, and their 8px corner runs parallel to it. -->
<div
	class="flex h-96 overflow-hidden rounded-[calc(var(--panel-radius,0.75rem)+4px*var(--corner-scale,1))] shadow-sm"
>
	<Sidebar.Root bind:collapsed>
		{#snippet brand()}Clínica Norte{/snippet}
		<Sidebar.Nav>
			<Sidebar.Group>
				<Sidebar.Item href="#inbox" icon={Inbox} count={4}>Inbox</Sidebar.Item>
				<Sidebar.Item href="#calendar" icon={Calendar} current>Calendar</Sidebar.Item>
				<Sidebar.Item href="#patients" icon={Users}>Patients</Sidebar.Item>
			</Sidebar.Group>
			<Sidebar.Group heading="Laboratory">
				<Sidebar.Item href="#cultures" icon={FlaskConical} count={12}>Cultures</Sidebar.Item>
			</Sidebar.Group>
		</Sidebar.Nav>
		{#snippet footer()}
			<Sidebar.Nav label="Account">
				<Sidebar.Group>
					<Sidebar.Item href="#settings" icon={Settings}>Settings</Sidebar.Item>
				</Sidebar.Group>
			</Sidebar.Nav>
		{/snippet}
	</Sidebar.Root>
	<div class="bg-canvas text-body text-ink-muted flex-1 p-4">The page.</div>
</div>

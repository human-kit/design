<script lang="ts">
	import * as Mention from '@registry/ui/mention';
	import * as Avatar from '@registry/ui/avatar';

	type Person = { id: string; label: string; email: string };

	const directory: Person[] = [
		{ id: 'agarcia', label: 'Agustina García', email: 'agarcia@estudio.com.ar' },
		{ id: 'blopez', label: 'Bruno López', email: 'blopez@estudio.com.ar' },
		{ id: 'cherrera', label: 'Camila Herrera', email: 'cherrera@estudio.com.ar' },
		{ id: 'fdominguez', label: 'Facundo Domínguez', email: 'fdominguez@estudio.com.ar' },
		{ id: 'mbenitez', label: 'Micaela Benítez', email: 'mbenitez@estudio.com.ar' },
		{ id: 'nalvarez', label: 'Nicolás Álvarez', email: 'nalvarez@estudio.com.ar' },
		{ id: 'rmolina', label: 'Renata Molina', email: 'rmolina@estudio.com.ar' }
	];

	// Stands in for a request to a server. The root waits for the typing to pause, drops an
	// answer that comes after a newer query, and aborts the signal of the older one.
	function search(query: string, { signal }: { signal: AbortSignal }) {
		return new Promise<Person[]>((resolve, reject) => {
			const timer = setTimeout(() => {
				const q = query.toLocaleLowerCase('es-AR');
				resolve(directory.filter((person) => person.label.toLocaleLowerCase('es-AR').includes(q)));
			}, 700);
			signal.addEventListener('abort', () => {
				clearTimeout(timer);
				reject(signal.reason);
			});
		});
	}
</script>

<Mention.Root triggers={[{ char: '@', items: search }]} debounce={200}>
	<Mention.Input boxClass="w-80" aria-label="Share with" placeholder="Type @ and a name" />
	<Mention.Popup>
		<Mention.Loading>Searching the directory…</Mention.Loading>
		<Mention.Empty>
			{#snippet children(query)}
				{query === '' ? 'Type a name' : `Nobody called “${query}”`}
			{/snippet}
		</Mention.Empty>
		<Mention.List aria-label="People">
			{#snippet children(person)}
				<Mention.Item item={person} description={person.email}>
					{#snippet icon()}<Avatar.Root name={person.label} size="sm" decorative />{/snippet}
					{person.label}
				</Mention.Item>
			{/snippet}
		</Mention.List>
	</Mention.Popup>
</Mention.Root>

import { rx, sv, m } from './_compare.mjs';
import { ns } from './_hk.mjs';

export default {
	interaction: {
		type: 'click',
		target: { role: 'button', name: 'Next' },
		exact: false,
		result: { text: '[data-bench-probe="page"]' }
	},
	hk: {
		imports: [ns('Pagination', 'pagination')],
		script: `let page = $state(4);`,
		markup: `<Pagination.Root bind:page count={24 + tick} />
<p data-bench-probe="page">{page}</p>`
	},
	'shadcn-svelte': {
		imports: [sv('Pagination', 'pagination')],
		script: `let page = $state(4);`,
		markup: `<Pagination.Root count={(24 + tick) * 10} perPage={10} bind:page>
	{#snippet children({ pages, currentPage })}
		<Pagination.Content>
			<Pagination.Item><Pagination.Previous /></Pagination.Item>
			{#each pages as item (item.key)}
				{#if item.type === 'ellipsis'}
					<Pagination.Item><Pagination.Ellipsis /></Pagination.Item>
				{:else}
					<Pagination.Item><Pagination.Link page={item} isActive={currentPage === item.value}>{item.value}</Pagination.Link></Pagination.Item>
				{/if}
			{/each}
			<Pagination.Item><Pagination.Next /></Pagination.Item>
		</Pagination.Content>
	{/snippet}
</Pagination.Root>
<p data-bench-probe="page">{page}</p>`
	},
	'shadcn-react': {
		imports: [rx('Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious', 'pagination')],
		hooks: `const [page, setPage] = useState(4);`,
		markup: `<Pagination>
	<PaginationContent>
		<PaginationItem><PaginationPrevious href="#" onClick={(event) => { event.preventDefault(); setPage(page - 1); }} /></PaginationItem>
		<PaginationItem><PaginationLink href="#">1</PaginationLink></PaginationItem>
		<PaginationItem><PaginationEllipsis /></PaginationItem>
		{[page - 1, page, page + 1].map((n) => (
			<PaginationItem key={n}><PaginationLink href="#" isActive={n === page} onClick={(event) => { event.preventDefault(); setPage(n); }}>{n}</PaginationLink></PaginationItem>
		))}
		<PaginationItem><PaginationEllipsis /></PaginationItem>
		<PaginationItem><PaginationLink href="#">{24 + tick}</PaginationLink></PaginationItem>
		<PaginationItem><PaginationNext href="#" onClick={(event) => { event.preventDefault(); setPage(page + 1); }} /></PaginationItem>
	</PaginationContent>
</Pagination>
<p data-bench-probe="page">{page}</p>`,
		interaction: { type: 'click', target: { role: 'link', name: 'next' }, exact: false, result: { text: '[data-bench-probe="page"]' } }
	},
	mui: {
		imports: [m('Pagination')],
		hooks: `const [page, setPage] = useState(4);`,
		markup: `<>
	<Pagination count={24 + tick} page={page} onChange={(_, value) => setPage(value)} />
	<p data-bench-probe="page">{page}</p>
</>`
	}
};

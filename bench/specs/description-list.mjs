import { ns } from './_hk.mjs';

export default {
	interaction: { type: 'none', reason: 'Static terms and details.' },
	hk: {
		imports: [ns('DescriptionList', 'description-list')],
		markup: `<DescriptionList.Root class="max-w-md">
	<DescriptionList.Item>
		<DescriptionList.Term>Patient</DescriptionList.Term>
		<DescriptionList.Details>María Fernanda Ruiz {tick}</DescriptionList.Details>
	</DescriptionList.Item>
	<DescriptionList.Item>
		<DescriptionList.Term>Date of birth</DescriptionList.Term>
		<DescriptionList.Details>12 March 1988</DescriptionList.Details>
	</DescriptionList.Item>
	<DescriptionList.Item>
		<DescriptionList.Term>Treatment</DescriptionList.Term>
		<DescriptionList.Details>Frozen embryo transfer</DescriptionList.Details>
	</DescriptionList.Item>
</DescriptionList.Root>`
	},
	'shadcn-svelte': { na: 'shadcn ships no such component.' },
	'shadcn-react': { na: 'shadcn ships no such component.' },
	mui: { na: 'MUI ships no such component.' }
};

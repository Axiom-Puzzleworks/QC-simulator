import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';
import { modules, getModule } from '$lib/quantum/modules';

export const entries: EntryGenerator = () => modules.map((m) => ({ module: m.slug }));

export const load: PageLoad = ({ params }) => {
	const module = getModule(params.module);
	if (!module) error(404, 'Module not found');
	const index = modules.indexOf(module);
	return {
		module,
		previous: index > 0 ? modules[index - 1] : undefined,
		next: index < modules.length - 1 ? modules[index + 1] : undefined
	};
};

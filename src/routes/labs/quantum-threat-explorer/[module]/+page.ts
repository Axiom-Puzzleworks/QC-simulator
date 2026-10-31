import { error } from '@sveltejs/kit';
import type { Component } from 'svelte';
import type { EntryGenerator, PageLoad } from './$types';
import { modules, getModule } from '$lib/quantum/modules';

export const entries: EntryGenerator = () => modules.map((m) => ({ module: m.slug }));

// One .svx lesson per module, named by its slug, each in its own chunk: a
// module page downloads only its own lesson (phase 7 performance pass).
const lessons = import.meta.glob<{ default: Component }>('$lib/quantum/lessons/*.svx');

export const load: PageLoad = async ({ params }) => {
	const module = getModule(params.module);
	if (!module) error(404, 'Module not found');
	const index = modules.indexOf(module);
	const entry = Object.entries(lessons).find(([path]) => path.endsWith(`/${module.slug}.svx`));
	return {
		module,
		lesson: entry ? (await entry[1]()).default : undefined,
		previous: index > 0 ? modules[index - 1] : undefined,
		next: index < modules.length - 1 ? modules[index + 1] : undefined
	};
};

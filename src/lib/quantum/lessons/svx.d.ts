// Lesson files (.svx) compile to Svelte components (mdsvex). PORTED with
// src/lib/quantum, so the site's type checker understands them too.
declare module '*.svx' {
	import type { Component } from 'svelte';
	const component: Component;
	export default component;
}

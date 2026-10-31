import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { mdsvex } from 'mdsvex';
import { defineConfig } from 'vitest/config';

// All SvelteKit configuration lives here, as in the Axiom-verity.com site:
// options passed to the plugin replace svelte.config.js entirely.
export default defineConfig({
	plugins: [
		sveltekit({
			// Lesson prose is written in .svx files (mdsvex) so the content author can
			// edit Markdown and embed interactive components. DESIGN.md section 5.5.
			extensions: ['.svelte', '.svx'],
			preprocess: [mdsvex({ extensions: ['.svx'] })],

			compilerOptions: {
				// Force runes mode for the project, except for libraries, exactly as the
				// site does.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Standalone build: fully prerendered static files for a Render Static Site.
			// On a future move into the site repository this becomes the site's
			// adapter-node, and the routes prerender under its sitewide default.
			adapter: adapter({
				pages: 'build',
				assets: 'build',
				fallback: '404.html',
				precompress: false,
				strict: true
			}),

			// Content security policy as a <meta> tag on every prerendered page, with a
			// hash for SvelteKit's one inline bootstrap script, so no other inline
			// script can run. Inline styles stay allowed for Svelte's style: directives.
			// frame-ancestors cannot be set by <meta>; render.yaml sends it as a header.
			csp: {
				mode: 'hash',
				directives: {
					'default-src': ['self'],
					'script-src': ['self'],
					'style-src': ['self', 'unsafe-inline'],
					'img-src': ['self', 'data:'],
					'font-src': ['self'],
					'connect-src': ['self'],
					'worker-src': ['self', 'blob:'],
					'base-uri': ['self'],
					'form-action': ['none']
				}
			},

			alias: {
				// The Cowork visuals hand-off folder. See visuals/BRIEF.md.
				$visuals: 'visuals'
			}
		})
	],
	test: {
		include: ['tests/unit/**/*.test.ts', 'src/**/*.test.ts'],
		environment: 'node'
	}
});

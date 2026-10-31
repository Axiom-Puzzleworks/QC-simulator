import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { mdsvex } from 'mdsvex';
import { mathsPreprocessor } from './src/lib/quantum/build/maths.ts';
import { defineConfig } from 'vitest/config';

// All SvelteKit configuration lives here, as in the Axiom-verity.com site:
// options passed to the plugin replace svelte.config.js entirely.
export default defineConfig({
	plugins: [
		sveltekit({
			// Lesson prose is written in .svx files (mdsvex) so the content author can
			// edit Markdown and embed interactive components. DESIGN.md section 5.5.
			extensions: ['.svelte', '.svx'],
			// LaTeX in lessons becomes static MathML first (src/lib/quantum/build/maths.ts).
			preprocess: [mathsPreprocessor(), mdsvex({ extensions: ['.svx'] })],

			compilerOptions: {
				// Force runes mode for the project, except for libraries, exactly as the
				// site does.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Local build: fully prerendered static files, served by `npm run preview`.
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
			// This protects the local build only; after the port the site sets its own
			// headers (docs/PORTING.md section 3).
			// Small stylesheets go inline in the HTML instead of as separate requests:
			// each module page would otherwise wait on about ten render-blocking files
			// (phase 7 performance pass; Lighthouse "render-blocking requests").
			inlineStyleThreshold: 10240,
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

			typescript: {
				// The generated config type-checks src/ and test/, but this project's
				// tests live in tests/ and its command-line tools in scripts/.
				config: (config) => {
					config.include.push('../tests/**/*.ts', '../scripts/**/*.ts');
				}
			}
		})
	],
	test: {
		include: ['tests/unit/**/*.test.ts', 'src/**/*.test.ts'],
		environment: 'node',
		coverage: {
			provider: 'v8',
			// The milestone M1 bar: the engine, algorithms and the chart helpers are
			// the parts whose correctness can be proven, so they carry the coverage
			// requirement. The worker session and components are covered by the
			// server-render and end-to-end tests instead.
			include: [
				'src/lib/quantum/core/**/*.ts',
				'src/lib/quantum/algorithms/**/*.ts',
				'src/lib/quantum/worker/engine.ts',
				'src/lib/quantum/viz/*.ts',
				'src/lib/quantum/build/*.ts',
				'src/lib/quantum/lessons/**/*.ts'
			],
			exclude: ['**/index.ts'],
			reporter: ['text', 'html'],
			thresholds: { lines: 95, statements: 95, functions: 95, branches: 90 }
		}
	}
});

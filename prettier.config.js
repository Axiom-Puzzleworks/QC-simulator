// Matches the Axiom-verity.com site's formatting conventions so a future move
// into that repository produces a clean diff (docs/adr/001-publishing-context.md).
// The site's Tailwind plugin is omitted: this project does not use Tailwind.

/** @type {import("prettier").Config} */
const config = {
	useTabs: true,
	singleQuote: true,
	trailingComma: 'none',
	printWidth: 100,
	plugins: ['prettier-plugin-svelte'],
	overrides: [{ files: '*.svelte', options: { parser: 'svelte' } }]
};

export default config;

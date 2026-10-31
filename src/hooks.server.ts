// LOCAL ONLY: not ported. On Axiom-verity.com the site loads its own fonts.
//
// The local stand-in bundles the site fonts. Preloading the two that render
// above the fold (Newsreader 600 for headings, Inter 400 for text) stops the
// heading reflowing when they arrive, which Lighthouse counted as a layout
// shift of about 0.2 on module 0 (phase 7 performance pass).

import type { Handle } from '@sveltejs/kit';

const ABOVE_THE_FOLD = [
	/newsreader-latin-600-normal\.[^.]+\.woff2$/,
	/inter-latin-400-normal\.[^.]+\.woff2$/
];

export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		preload: ({ type, path }) =>
			type === 'js' ||
			type === 'css' ||
			(type === 'font' && ABOVE_THE_FOLD.some((re) => re.test(path)))
	});

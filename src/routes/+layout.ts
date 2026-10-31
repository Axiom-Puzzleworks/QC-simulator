// Every page prerenders to static HTML, matching the Axiom-verity.com sitewide
// default. Real content must never wait for hydration (DESIGN.md section 1.2).
export const prerender = true;
// Folder-style output (modules/x/index.html) is served by every static host,
// including a Render Static Site, without rewrite rules.
export const trailingSlash = 'always';
